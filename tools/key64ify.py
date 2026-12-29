import base64

# Im more used to python that's why im not using js

key = "DA7BF2786AF19EA2F94898CC3DA83577D6228977DD1985642FF589A966270B60"

print(base64.b64encode(bytes.fromhex(key)).decode())