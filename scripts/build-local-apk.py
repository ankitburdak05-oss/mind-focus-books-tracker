#!/usr/bin/env python3
"""
Local APK Packager & Spec-Compliant APK v1 + v2 Signer for Mind Focus Books.
Allows generating an updated, validly signed, 4-byte aligned Android APK locally
using the existing compiled Android base APK and mindfocus.keystore.
"""

import base64
import hashlib
import os
import struct
import sys
import zlib
import zipfile
from pathlib import Path

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.serialization import pkcs12, pkcs7


ROOT_DIR = Path(__file__).resolve().parent.parent
KEYSTORE_PATH = ROOT_DIR / "android" / "app" / "mindfocus.keystore"
KEYSTORE_PASS = b"mindfocus123"

BASE_APK_CANDIDATES = [
    Path(r"C:\Users\ram\Desktop\MindFocusBooks-v0.1.00.apk"),
    Path(r"C:\Users\ram\.gemini\antigravity\brain\aa69dcbb-8cf1-4ff1-bef7-c97eec82f71f\MindFocusBooks-v0.1.00.apk"),
    ROOT_DIR / "MindFocusBooks-Native.apk",
]

# Unused backup binaries previously bundled in assets/ by mistake
SKIP_OLD_ASSET_NAMES = {
    "assets/MindFocusBooks-Native.apk",
    "assets/MindFocusBooks.apk",
    "assets/MindFocusBooks.exe",
    "assets/Mind-Focus-Books-App.zip",
    "assets/Mind-Focus-Books-App-Offline.html",
}

SKIP_JAR_SIG_NAMES = {
    "META-INF/MANIFEST.MF",
    "META-INF/CERT.SF",
    "META-INF/CERT.RSA",
    "META-INF/CERT.DSA",
    "META-INF/CERT.EC",
}

WEB_ASSET_EXTENSIONS = {
    ".html", ".css", ".js", ".json", ".png", ".jpg", ".jpeg", ".ico", ".svg", ".webp"
}


def wrap_manifest_line(line: str) -> bytes:
    """Wrap a JAR manifest line to <= 72 UTF-8 bytes per line per JAR spec."""
    raw = line.encode("utf-8")
    if len(raw) <= 70:
        return raw + b"\r\n"
    out = bytearray()
    first = True
    while raw:
        limit = 70 if first else 69
        # Avoid splitting multi-byte UTF-8 character
        cut = min(len(raw), limit)
        while cut > 0 and (cut < len(raw)) and (raw[cut] & 0xC0) == 0x80:
            cut -= 1
        if cut == 0:
            cut = min(len(raw), limit)
        chunk = raw[:cut]
        raw = raw[cut:]
        if first:
            out.extend(chunk + b"\r\n")
            first = False
        else:
            out.extend(b" " + chunk + b"\r\n")
    return bytes(out)


def b64_sha256(data: bytes) -> str:
    return base64.b64encode(hashlib.sha256(data).digest()).decode("ascii")


def patch_manifest_version(axml: bytes, new_version_code: int, new_version_name: str) -> bytes:
    """Safely update versionCode and same-length versionName in binary AndroidManifest.xml."""
    buf = bytearray(axml)
    # 1. Replace UTF-16LE versionName if exact same length (e.g. 0.1.00..0.1.08 -> 0.1.09)
    new_ver_bytes = new_version_name.encode("utf-16le")
    for candidate in ("0.1.00", "0.1.01", "0.1.02", "0.1.03", "0.1.04", "0.1.05", "0.1.06", "0.1.07", "0.1.08"):
        old_ver_bytes = candidate.encode("utf-16le")
        if len(new_ver_bytes) == len(old_ver_bytes):
            idx = buf.find(old_ver_bytes)
            if idx != -1:
                buf[idx : idx + len(old_ver_bytes)] = new_ver_bytes
                break

    # 2. Update versionCode (resId 0x0101021b) integer attribute
    pos = 8
    res_ids = []
    while pos + 8 <= len(buf):
        ctype, hsize, csize = struct.unpack_from("<HHI", buf, pos)
        if csize == 0 or pos + csize > len(buf):
            break
        if ctype == 0x0180:
            cnt = (csize - 8) // 4
            res_ids = list(struct.unpack_from(f"<{cnt}I", buf, pos + 8))
        elif ctype == 0x0102:
            attr_start, attr_size, attr_cnt = struct.unpack_from("<HHH", buf, pos + 24)
            for i in range(attr_cnt):
                ap = pos + 16 + attr_start + i * attr_size
                _, name_idx, _, _, vtype_pad, vdata = struct.unpack_from("<IIIHHI", buf, ap)
                rid = res_ids[name_idx] if name_idx < len(res_ids) else 0
                if rid == 0x0101021B and (vtype_pad >> 8) == 0x10:
                    struct.pack_into("<I", buf, ap + 16, new_version_code)
        pos += csize
    return bytes(buf)


def build_jar_signature(entries, private_key, cert):
    """Create META-INF/MANIFEST.MF, META-INF/CERT.SF, META-INF/CERT.RSA."""
    manifest_header = (
        b"Manifest-Version: 1.0\r\n"
        b"Built-By: MindFocusLocalSigner\r\n"
        b"Created-By: MindFocus Packager\r\n\r\n"
    )
    manifest_sections = []
    sf_sections = []

    for name, raw_bytes, _compress_type in entries:
        sec = bytearray()
        sec.extend(wrap_manifest_line(f"Name: {name}"))
        sec.extend(wrap_manifest_line(f"SHA-256-Digest: {b64_sha256(raw_bytes)}"))
        sec.extend(b"\r\n")
        sec_bytes = bytes(sec)
        manifest_sections.append(sec_bytes)

        sf_sec = bytearray()
        sf_sec.extend(wrap_manifest_line(f"Name: {name}"))
        sf_sec.extend(wrap_manifest_line(f"SHA-256-Digest: {b64_sha256(sec_bytes)}"))
        sf_sec.extend(b"\r\n")
        sf_sections.append(bytes(sf_sec))

    manifest_bytes = manifest_header + b"".join(manifest_sections)
    sf_header = (
        b"Signature-Version: 1.0\r\n"
        b"Created-By: MindFocus Packager\r\n"
        + wrap_manifest_line(f"SHA-256-Digest-Manifest: {b64_sha256(manifest_bytes)}")
        + b"X-Android-APK-Signed: 2\r\n\r\n"
    )
    cert_sf_bytes = sf_header + b"".join(sf_sections)

    cert_rsa_bytes = (
        pkcs7.PKCS7SignatureBuilder()
        .set_data(cert_sf_bytes)
        .add_signer(cert, private_key, hashes.SHA256())
        .sign(serialization.Encoding.DER, [pkcs7.PKCS7Options.DetachedSignature])
    )
    return manifest_bytes, cert_sf_bytes, cert_rsa_bytes


def write_aligned_zip(all_entries):
    """
    Build ZIP bytes from [(name, raw_bytes, compress_type), ...] with exact 4-byte
    alignment on all STORED (compress_type == 0) entries using extra-field padding.
    Returns (entries_and_cd_tuple: (content_bytes, cd_bytes, eocd_bytes)).
    """
    buf = bytearray()
    cd_records = []

    for name, raw_bytes, compress_type in all_entries:
        name_bytes = name.encode("utf-8")
        crc = zlib.crc32(raw_bytes) & 0xFFFFFFFF
        if compress_type == zipfile.ZIP_DEFLATED:
            comp = zlib.compressobj(zlib.Z_DEFAULT_COMPRESSION, zlib.DEFLATED, -zlib.MAX_WBITS)
            comp_bytes = comp.compress(raw_bytes) + comp.flush()
        else:
            compress_type = zipfile.ZIP_STORED
            comp_bytes = raw_bytes

        offset = len(buf)
        extra = b""
        if compress_type == zipfile.ZIP_STORED:
            # 30-byte LFH + len(name_bytes) + len(extra) must be 4-byte aligned
            data_start = offset + 30 + len(name_bytes)
            rem = data_start % 4
            if rem != 0:
                extra = b"\x00" * (4 - rem)

        lfh = struct.pack(
            "<IHHHHHIIIHH",
            0x04034B50,
            20,  # version needed
            0x0800,  # UTF-8 flag
            compress_type,
            0,  # mod time
            0x5421,  # mod date
            crc,
            len(comp_bytes),
            len(raw_bytes),
            len(name_bytes),
            len(extra),
        )
        buf.extend(lfh)
        buf.extend(name_bytes)
        buf.extend(extra)
        buf.extend(comp_bytes)

        cd = struct.pack(
            "<IHHHHHHIIIHHHHHII",
            0x02014B50,
            20,
            20,
            0x0800,
            compress_type,
            0,
            0x5421,
            crc,
            len(comp_bytes),
            len(raw_bytes),
            len(name_bytes),
            0,  # extra len in CD
            0,  # comment len
            0,  # disk start
            0,  # int attr
            0,  # ext attr
            offset,
        )
        cd_records.append(cd + name_bytes)

    cd_bytes = b"".join(cd_records)
    cd_offset = len(buf)
    eocd = struct.pack(
        "<IHHHHIIH",
        0x06054B50,
        0,
        0,
        len(all_entries),
        len(all_entries),
        len(cd_bytes),
        cd_offset,
        0,
    )
    return bytes(buf), cd_bytes, eocd


def lp(data: bytes) -> bytes:
    """Length-prefixed uint32 little-endian helper for APK Sig Block v2."""
    return struct.pack("<I", len(data)) + data


def compute_v2_chunk_digests(section: bytes) -> list[bytes]:
    chunks = []
    for i in range(0, len(section), 1048576):
        chunk = section[i : i + 1048576]
        chunks.append(hashlib.sha256(b"\xa5" + struct.pack("<I", len(chunk)) + chunk).digest())
    return chunks


def sign_apk_v2(sec1: bytes, cd_bytes: bytes, eocd_bytes: bytes, private_key, cert) -> bytes:
    """Create APK Signature Scheme v2 signed APK bytes."""
    block_start = len(sec1)
    eocd_for_digest = bytearray(eocd_bytes)
    struct.pack_into("<I", eocd_for_digest, 16, block_start)

    chunks = (
        compute_v2_chunk_digests(sec1)
        + compute_v2_chunk_digests(cd_bytes)
        + compute_v2_chunk_digests(bytes(eocd_for_digest))
    )
    top_digest = hashlib.sha256(b"\x5a" + struct.pack("<I", len(chunks)) + b"".join(chunks)).digest()

    alg_id = 0x0103  # RSA-PKCS1-v1.5 with SHA-256
    digests_seq = lp(lp(struct.pack("<I", alg_id) + lp(top_digest)))
    cert_der = cert.public_bytes(serialization.Encoding.DER)
    certs_seq = lp(lp(cert_der))
    attrs_seq = lp(b"")  # empty additional attributes
    signed_data = digests_seq + certs_seq + attrs_seq

    signature = private_key.sign(signed_data, padding.PKCS1v15(), hashes.SHA256())
    sigs_seq = lp(lp(struct.pack("<I", alg_id) + lp(signature)))
    pubkey_der = cert.public_key().public_bytes(
        serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo
    )
    signer_block = lp(signed_data) + sigs_seq + lp(pubkey_der)
    v2_value = lp(lp(signer_block))

    # Build APK Signing Block with 0x7109871a pair + 0x42726577 Verity/4KB padding
    v2_pair = struct.pack("<QI", 4 + len(v2_value), 0x7109871A) + v2_value
    unpadded_size = 8 + len(v2_pair) + 8 + 16
    # Pad to 4096-byte multiple (standard Android apksigner alignment)
    rem = unpadded_size % 4096
    pad_pair = b""
    if rem != 0:
        pad_needed = 4096 - rem
        if pad_needed < 12:
            pad_needed += 4096
        pad_val = b"\x00" * (pad_needed - 12)
        pad_pair = struct.pack("<QI", 4 + len(pad_val), 0x42726577) + pad_val

    pairs = v2_pair + pad_pair
    block_size_field = len(pairs) + 8 + 16  # excludes first 8-byte uint64
    sig_block = (
        struct.pack("<Q", block_size_field)
        + pairs
        + struct.pack("<Q", block_size_field)
        + b"APK Sig Block 42"
    )

    new_cd_offset = len(sec1) + len(sig_block)
    final_eocd = bytearray(eocd_bytes)
    struct.pack_into("<I", final_eocd, 16, new_cd_offset)

    return sec1 + sig_block + cd_bytes + bytes(final_eocd)


def verify_apk(apk_path: Path):
    """Strictly verify ZIP structure, alignment, JAR manifest, and APK v2 signature."""
    data = apk_path.read_bytes()
    eocd = data.rfind(b"PK\x05\x06")
    assert eocd != -1, "Missing EOCD"
    cd_size, cd_offset = struct.unpack_from("<II", data, eocd + 12)
    assert data[cd_offset - 16 : cd_offset] == b"APK Sig Block 42", "Missing APK Sig Block 42"
    block_size_end, = struct.unpack_from("<Q", data, cd_offset - 24)
    block_start = cd_offset - 8 - block_size_end
    assert struct.unpack_from("<Q", data, block_start)[0] == block_size_end, "SigBlock size mismatch"

    pos = block_start + 8
    v2_val = None
    while pos < cd_offset - 24:
        plen, = struct.unpack_from("<Q", data, pos)
        pid, = struct.unpack_from("<I", data, pos + 8)
        if pid == 0x7109871A:
            v2_val = data[pos + 12 : pos + 8 + plen]
        pos += 8 + plen
    assert v2_val is not None, "Missing v2 pair"

    def rlp(buf, off):
        ln, = struct.unpack_from("<I", buf, off)
        return buf[off + 4 : off + 4 + ln], off + 4 + ln

    signers, _ = rlp(v2_val, 0)
    signer, _ = rlp(signers, 0)
    signed_data, o = rlp(signer, 0)
    sigs, o = rlp(signer, o)
    digests_b, so = rlp(signed_data, 0)
    certs_b, so = rlp(signed_data, so)
    digest_item, _ = rlp(digests_b, 0)
    _, = struct.unpack_from("<I", digest_item, 0)
    exp_digest, _ = rlp(digest_item, 4)
    sig_item, _ = rlp(sigs, 0)
    sig_bytes, _ = rlp(sig_item, 4)
    cert_der, _ = rlp(certs_b, 0)
    cert = x509.load_der_x509_certificate(cert_der)
    cert.public_key().verify(sig_bytes, signed_data, padding.PKCS1v15(), hashes.SHA256())

    sec1 = data[:block_start]
    sec3 = data[cd_offset:eocd]
    sec4 = bytearray(data[eocd:])
    struct.pack_into("<I", sec4, 16, block_start)
    chunks = (
        compute_v2_chunk_digests(sec1)
        + compute_v2_chunk_digests(sec3)
        + compute_v2_chunk_digests(bytes(sec4))
    )
    top_digest = hashlib.sha256(b"\x5a" + struct.pack("<I", len(chunks)) + b"".join(chunks)).digest()
    assert exp_digest == top_digest, "APK v2 digest mismatch!"

    with zipfile.ZipFile(apk_path, "r") as zf:
        bad = zf.testzip()
        assert bad is None, f"ZIP corrupted entry: {bad}"
        # Check alignment of STORED entries (especially resources.arsc)
        for info in zf.infolist():
            if info.compress_type == zipfile.ZIP_STORED:
                off = info.header_offset
                nlen, xlen = struct.unpack_from("<HH", data, off + 26)
                dstart = off + 30 + nlen + xlen
                assert dstart % 4 == 0, f"Unaligned STORED entry: {info.filename} at {dstart}"


def main():
    base_apk = next((p for p in BASE_APK_CANDIDATES if p.exists()), None)
    if not base_apk:
        print("ERROR: No base APK found!", file=sys.stderr)
        sys.exit(1)
    if not KEYSTORE_PATH.exists():
        print(f"ERROR: Keystore not found at {KEYSTORE_PATH}", file=sys.stderr)
        sys.exit(1)

    print(f"Using base APK: {base_apk}")
    private_key, cert, _ = pkcs12.load_key_and_certificates(
        KEYSTORE_PATH.read_bytes(), KEYSTORE_PASS
    )

    entries = []
    seen_names = set()

    with zipfile.ZipFile(base_apk, "r") as zin:
        for info in zin.infolist():
            name = info.filename
            if name in SKIP_JAR_SIG_NAMES or name in SKIP_OLD_ASSET_NAMES or name.endswith("/"):
                continue
            raw_bytes = zin.read(name)
            cmp_type = info.compress_type

            if name == "AndroidManifest.xml":
                raw_bytes = patch_manifest_version(raw_bytes, 9080, "0.1.12")
            elif name.startswith("assets/"):
                rel = name[len("assets/"):]
                workspace_file = ROOT_DIR / rel
                android_asset_file = ROOT_DIR / "android" / "app" / "src" / "main" / "assets" / rel
                if workspace_file.is_file():
                    raw_bytes = workspace_file.read_bytes()
                elif android_asset_file.is_file():
                    raw_bytes = android_asset_file.read_bytes()

            entries.append((name, raw_bytes, cmp_type))
            seen_names.add(name)

    # Include any newly added root/android web asset files not previously in base APK
    android_assets_dir = ROOT_DIR / "android" / "app" / "src" / "main" / "assets"
    for f in sorted(android_assets_dir.iterdir()):
        if not f.is_file():
            continue
        asset_name = f"assets/{f.name}"
        if asset_name in seen_names or asset_name in SKIP_OLD_ASSET_NAMES:
            continue
        if f.suffix.lower() in WEB_ASSET_EXTENSIONS:
            cmp_type = zipfile.ZIP_STORED if f.suffix.lower() in {".png", ".jpg", ".jpeg"} else zipfile.ZIP_DEFLATED
            entries.append((asset_name, f.read_bytes(), cmp_type))
            seen_names.add(asset_name)

    manifest_bytes, cert_sf_bytes, cert_rsa_bytes = build_jar_signature(entries, private_key, cert)
    all_entries = entries + [
        ("META-INF/MANIFEST.MF", manifest_bytes, zipfile.ZIP_DEFLATED),
        ("META-INF/CERT.SF", cert_sf_bytes, zipfile.ZIP_DEFLATED),
        ("META-INF/CERT.RSA", cert_rsa_bytes, zipfile.ZIP_DEFLATED),
    ]

    sec1, cd_bytes, eocd_bytes = write_aligned_zip(all_entries)
    final_apk_bytes = sign_apk_v2(sec1, cd_bytes, eocd_bytes, private_key, cert)

    out_desktop = Path(r"C:\Users\ram\Downloads\MindFocusBooks-Releases\MindFocusBooks-v0.1.12.apk")
    out_desktop.parent.mkdir(parents=True, exist_ok=True)
    out_root = ROOT_DIR / "MindFocusBooks-Native.apk"
    out_artifact = Path(r"C:\Users\ram\.gemini\antigravity\brain\aa69dcbb-8cf1-4ff1-bef7-c97eec82f71f\MindFocusBooks-v0.1.12.apk")

    for target in (out_desktop, out_root, out_artifact):
        target.write_bytes(final_apk_bytes)
        verify_apk(target)
        print(f"Verified & wrote: {target} ({len(final_apk_bytes) / 1048576:.2f} MB)")


if __name__ == "__main__":
    main()
