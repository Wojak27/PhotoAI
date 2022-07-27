import hmac
import hashlib
import base64

def encryptValue(value):
    """
    Encrypts a value using a key
    """
    signature = hmac.new(b'2OJB:#bc{8yNIUq', msg=value.encode('utf-8'), digestmod=hashlib.sha256).digest()
    signature = base64.b64encode(signature).decode()
    signature = signature.replace('=', '')
    signature = signature.replace('+', '-')
    signature = signature.replace('/', '_')
    return signature
signature = encryptValue("karol")
print(signature)