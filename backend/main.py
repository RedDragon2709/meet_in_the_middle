from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from Crypto.Cipher import DES

app = FastAPI(title="Double DES & MITM Simulator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# DES FUNCTIONS (User's original code — no changes)
# ============================================================


def make_des_key(k):
    """
    Convert an 8-bit integer into an 8-byte DES key.
    Example:
        58 -> 000000000000003A
    """
    return k.to_bytes(8, byteorder='big')


def des_encrypt(key, plaintext):
    cipher = DES.new(make_des_key(key), DES.MODE_ECB)
    return cipher.encrypt(plaintext)


def des_decrypt(key, ciphertext):
    cipher = DES.new(make_des_key(key), DES.MODE_ECB)
    return cipher.decrypt(ciphertext)


# DOUBLE DES

def double_des_encrypt(k1, k2, plaintext):
    intermediate = des_encrypt(k1, plaintext)
    ciphertext = des_encrypt(k2, intermediate)
    return intermediate, ciphertext


def double_des_decrypt(k1, k2, ciphertext):
    intermediate = des_decrypt(k2, ciphertext)
    plaintext = des_decrypt(k1, intermediate)
    return plaintext


# MITM ATTACK

def mitm_attack(plaintext, ciphertext):

    table = {}

    forward_entries = []

    # Phase 1
    for k1 in range(256):
        mid = des_encrypt(k1, plaintext)
        table[mid] = k1
        forward_entries.append({
            "k1": k1,
            "intermediate": mid.hex()
        })

    # Phase 2
    candidates = []
    reverse_entries = []

    for k2 in range(256):

        mid = des_decrypt(k2, ciphertext)
        entry = {
            "k2": k2,
            "intermediate": mid.hex(),
            "match": False
        }

        if mid in table:
            entry["match"] = True
            entry["matchedK1"] = table[mid]
            candidates.append((table[mid], k2))

        reverse_entries.append(entry)

    return candidates, forward_entries, reverse_entries


# VERIFY CANDIDATES

def verify_candidates(candidates, plaintext, ciphertext):

    for k1, k2 in candidates:

        _, test_cipher = double_des_encrypt(
            k1,
            k2,
            plaintext
        )

        if test_cipher == ciphertext:
            return k1, k2

    return None


# ============================================================
# API Models
# ============================================================


class EncryptRequest(BaseModel):
    plaintext: str
    k1: int
    k2: int


class MITMRequest(BaseModel):
    plaintext: str
    ciphertext: str


# ============================================================
# API Endpoints
# ============================================================


@app.post("/api/encrypt")
def api_encrypt(req: EncryptRequest):
    plaintext_bytes = req.plaintext.encode()

    if len(plaintext_bytes) != 8:
        return {"error": "Plaintext must be exactly 8 characters."}

    if not (0 <= req.k1 <= 255 and 0 <= req.k2 <= 255):
        return {"error": "Keys must be between 0 and 255."}

    intermediate, ciphertext = double_des_encrypt(
        req.k1,
        req.k2,
        plaintext_bytes
    )

    return {
        "plaintext": req.plaintext,
        "plaintextHex": plaintext_bytes.hex(),
        "k1": req.k1,
        "k2": req.k2,
        "intermediate": intermediate.hex(),
        "ciphertext": ciphertext.hex(),
    }


@app.post("/api/decrypt")
def api_decrypt(req: EncryptRequest):
    try:
        ciphertext_bytes = bytes.fromhex(req.plaintext)
    except ValueError:
        return {"error": "Invalid hex ciphertext."}

    if len(ciphertext_bytes) != 8:
        return {"error": "Ciphertext must be exactly 8 bytes (16 hex chars)."}

    if not (0 <= req.k1 <= 255 and 0 <= req.k2 <= 255):
        return {"error": "Keys must be between 0 and 255."}

    plaintext = double_des_decrypt(req.k1, req.k2, ciphertext_bytes)

    return {
        "plaintext": plaintext.hex(),
        "plaintextAscii": plaintext.decode(errors="replace"),
        "k1": req.k1,
        "k2": req.k2,
    }


@app.post("/api/mitm")
def api_mitm(req: MITMRequest):
    plaintext_bytes = req.plaintext.encode()
    try:
        ciphertext_bytes = bytes.fromhex(req.ciphertext)
    except ValueError:
        return {"error": "Invalid hex ciphertext."}

    if len(plaintext_bytes) != 8:
        return {"error": "Plaintext must be exactly 8 characters."}

    if len(ciphertext_bytes) != 8:
        return {"error": "Ciphertext must be exactly 8 bytes."}

    candidates, forward_entries, reverse_entries = mitm_attack(
        plaintext_bytes,
        ciphertext_bytes
    )

    recovered = verify_candidates(
        candidates,
        plaintext_bytes,
        ciphertext_bytes
    )

    return {
        "forwardEntries": forward_entries,
        "reverseEntries": reverse_entries,
        "candidates": [
            {"k1": k1, "k2": k2} for k1, k2 in candidates
        ],
        "recovered": {
            "k1": recovered[0],
            "k2": recovered[1]
        } if recovered else None,
        "totalCandidates": len(candidates),
    }


@app.get("/api/health")
def health():
    return {"status": "ok"}
