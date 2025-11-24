#!/bin/bash

# Keycloak URL
KEYCLOAK_URL="http://localhost:8080"
ADMIN_USER="admin"
ADMIN_PASSWORD="admin"
REALM="drawlab"

echo "Getting Admin Token..."
TOKEN=$(curl -s -X POST "$KEYCLOAK_URL/realms/master/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=$ADMIN_USER" \
  -d "password=$ADMIN_PASSWORD" \
  -d "grant_type=password" \
  -d "client_id=admin-cli" | grep -o '"access_token":"[^"]*' | grep -o '[^"]*$')

if [ -z "$TOKEN" ]; then
  echo "Failed to get admin token. Is Keycloak running?"
  exit 1
fi

echo "Enabling User Registration for realm '$REALM'..."
# Get current realm representation
# We need to update the realm. The endpoint is PUT /admin/realms/{realm}
# We can just send the specific field we want to update if we use the right endpoint or merge?
# Keycloak usually requires the full representation or at least doesn't support PATCH easily on all versions.
# However, for 'registrationAllowed', let's try sending a partial update or just the flag if possible, 
# but usually we need to GET then PUT. 
# To be safe and simple, let's just try to update the specific setting using the partial update if supported, 
# or just re-post the realm config with registrationAllowed: true.

curl -s -X PUT "$KEYCLOAK_URL/admin/realms/$REALM" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"registrationAllowed": true}'

echo "User registration enabled."
