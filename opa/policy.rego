package authz

default allow = false

# Helper: Convert the comma-separated string into a set/list
user_roles := split(input.claims.roles, ",")

# Rule for Admin Endpoint
allow if{
    input.path == "/api/admin"
    user_roles[_] == "admin"
}

# Rule for User Endpoint
allow if{
    input.path == "/api/user"
    user_roles[_] == "user"
}

allow if{
    input.path == "/api/user/promote"
    input.method == "POST"
    user_roles[_] == "super"
}

allow if{
    input.path == "/api/user/demote"
    input.method == "POST"
    user_roles[_] == "super"
}
