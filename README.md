# Centralized Authorization and External IdP Authentication

A production-style, cloud-native authentication and authorization system built on AWS.  
This project uses **Auth0** as an external identity provider, **Amazon Cognito** as the central identity broker, **JWT-based role enforcement**, and **OPA (Open Policy Agent)** for fine-grained resource-level authorization.

---

## Overview

This application implements a secure end-to-end access control flow for a React frontend and Spring Boot backend deployed on Kubernetes. Authentication is federated through Auth0, tokens are issued and managed through Cognito, API requests are validated at the AWS API Gateway layer, and authorization decisions are enforced inside the backend using OPA as a sidecar container.

The project is designed to support:

- External identity federation
- Multi-tenant / organization-based login
- Role-based access control
- Resource-level authorization
- Private backend exposure through internal ALB + VPC Link
- Centralized logging and observability
- Super admin user role management

---

## Problem Statement

Set up a role-based secure system using:

- **Cognito** as the identity broker
- **Auth0** as the external identity provider
- **JWT** for role-based access
- **OPA** for resource-level permission checks

---

## Architecture

### High-level flow

1. User logs in through the frontend.
2. Frontend redirects to **Cognito Hosted UI**.
3. Cognito redirects to **Auth0** for authentication.
4. Auth0 authenticates the user and returns tokens.
5. Cognito issues a JWT containing custom claims.
6. Frontend sends the **access token** in the `Authorization` header.
7. **API Gateway** validates the token using Cognito issuer and JWKS.
8. Request is forwarded through **VPC Link** to an internal ALB.
9. Backend receives the request and invokes **OPA** through a sidecar on `localhost:8181`.
10. OPA evaluates the policy and returns `allow` or `deny`.
11. Backend returns the response or `403 Forbidden`.

---

## AWS Services Used

- Cognito
- API Gateway
- Lambda
- IAM
- EKS
- ECR
- ALB
- EC2
- AWS SDK
- CloudWatch

## External Tools Used

- Auth0
- Open Policy Agent
- Fluent Bit
- Docker

---

## Authentication Design

### Auth0 as the external IdP

Auth0 is used for authentication because it supports:

- OIDC and OAuth2
- Social login
- Multi-tenant organization support
- Managed identity setup

### Organization support

Organizations are created in Auth0 and users are assigned to them.  
The organization identifier is used as the `tenant_id` concept in the system.

### Custom claims injection

A post-login trigger is used in Auth0 to inject custom claims such as:

- `tenant_id`
- `org_name`
- `user_id`
- `group`

These claims are added to the token so they can be consumed by:

- API Gateway for validation
- Backend for authorization
- OPA policy evaluation

### Cognito as identity broker

Cognito acts as the central identity broker and is configured to federate with Auth0 through an OIDC-based identity provider.

Cognito is configured with:

- Email as the sign-in identifier
- Single Page Application client type
- Self-registration disabled
- Auth0 issuer URL, client ID, and client secret
- Scopes such as `openid`, `email`, and `profile`

---

## Token Flow

Cognito issues two tokens after successful login:

### ID Token

Contains user identity information such as:

- name
- email
- sub

This token is used by the frontend to display user details.

### Access Token

Contains custom claims such as:

- `tenant_id`
- `org_name`
- `user_id`
- `group` / roles

This token is used for API requests and is validated by:

- API Gateway
- OPA interceptor in the backend

---

## Backend Authorization with OPA

OPA is deployed as a **sidecar container** inside the same pod as the backend service.

### Why OPA is used

OPA keeps authorization logic separate from business logic.  
That means the backend stays focused on application logic while authorization policies stay centralized in Rego.

### How it works

- A Spring `HandlerInterceptor` runs before the controller.
- The interceptor extracts the bearer token.
- It base64-decodes the JWT payload.
- It sends a request to OPA at `http://localhost:8181/v1/data/authz/allow`.
- OPA evaluates the policy using:
  - token claims
  - HTTP method
  - request path
- If OPA returns `true`, the request proceeds.
- If OPA returns `false`, the backend returns `403 Forbidden`.

### Example policy logic

- Admin can access admin endpoints.
- User can access user endpoints.
- Super admin can promote or demote users.

---

## EKS Deployment

The application is deployed on **Amazon EKS**.

### Cluster setup

- EKS cluster created with standard support
- VPC, subnets, and security groups configured
- Public subnets used for load balancers
- Private subnets used for worker nodes
- Required EKS add-ons enabled
- Node group created for running pods

### Workload layout

The backend and OPA are deployed in the same pod as containers:

- `backend-app`
- `opa`

This allows authorization checks through `localhost`.

---

## Kubernetes Resources

### Deployment

The deployment runs:

- backend container
- OPA container

The deployment also configures:

- volumes for shared log storage
- health checks
- startup settings
- port mappings

### Service

The service is a **ClusterIP** service so it remains internal to the cluster.

### Ingress

Ingress is used to create an **internal ALB**.

This internal ALB is not exposed to the public internet directly.

---

## API Gateway Setup

The backend is exposed through an **HTTP API** in API Gateway.

### Why HTTP API

HTTP API was chosen for:

- lower latency
- lower cost
- built-in JWT validation

### API Gateway responsibilities

- Create routes using `{proxy+}`
- Attach integration to the internal ALB
- Configure JWT authorizer
- Validate using Cognito issuer URL and client ID
- Handle CORS

### Network flow

**Internet → API Gateway → VPC Link → Internal ALB → EKS Service → Pod**

VPC Link is required because API Gateway is outside the VPC and the internal ALB is private.

---

## Frontend Deployment

The frontend is containerized and deployed to EKS as well.

### Frontend characteristics

- React-based SPA
- Protected by Cognito authentication
- Uses a basic dashboard for admin/user actions
- Sends JWT access token with API requests

### Logout handling

Logout must be handled in two places:

1. Cognito session logout
2. Auth0 session logout

This is required because both systems maintain session state.

---

## User Management

The system includes role management for a **Super Admin**.

### Groups in Cognito

Users are managed through Cognito groups:

- `User`
- `Admin`
- `Super`

### Behavior

- `User` group gets read-only access
- `Admin` group gets elevated permissions
- `Super` group can promote or demote users

### Implementation choice

The project uses the backend + AWS SDK approach instead of a Lambda-only approach so that access control remains centralized and policy-driven.

### Flow

1. Super admin enters the user email.
2. Backend calls Cognito `ListUsers` to fetch the username.
3. Backend uses:
   - `AdminAddUserToGroup`
   - `AdminRemoveUserFromGroup`
4. OPA policy checks that only `super` role can use these routes.

---

## Observability

The project includes centralized logging for authorization decisions.

### Fluent Bit

Fluent Bit is deployed as a sidecar to collect logs from the OPA container.

### Logging flow

**OPA → decisions.log → Fluent Bit → CloudWatch**

### Why this setup

- Lightweight log collection
- Lower resource usage
- Easy observability of allow/deny decisions
- Good for auditing authorization behavior

### Future logging option

The PDF also mentions moving from CloudWatch to **OpenSearch** for richer log visualization.

---

## OpenSearch / Elasticsearch Direction

The document includes a future or extended logging setup using **AWS OpenSearch** instead of CloudWatch.

This setup is intended to provide:

- searchable logs
- dashboard-based visualization
- Kibana-like experience
- better debugging and auditing

---

## Key Security Decisions

- Auth0 handles user authentication
- Cognito brokers federated login
- API Gateway validates JWT before forwarding requests
- Backend performs policy-based authorization through OPA
- Internal ALB prevents public exposure of backend services
- IRSA is used for AWS permissions without static credentials
- OPA policies keep authorization centralized and auditable

---

## IRSA (IAM Roles for Service Accounts)

The EKS workloads use **IRSA** so that pods can access AWS services securely.

### Benefits

- No static AWS credentials
- Temporary credentials are injected automatically
- Permissions are limited to the attached IAM role
- Credentials rotate automatically

### Usage in this project

IRSA is used for:

- AWS Load Balancer Controller
- Fluent Bit CloudWatch / OpenSearch access
- Cognito operations from backend pods

---

## Repositories and Artifacts

This project is expected to include files such as:

- `deployment.yaml`
- `service.yaml`
- `ingress.yaml`
- `service-account.yaml`
- OPA `policy.rego`
- OPA `Dockerfile`
- backend Dockerfile
- frontend Dockerfile
- Fluent Bit config files
- parser config for log processing

---

## Setup Summary

### 1. Auth0
- Create an Auth0 account
- Create a Regular Web Application
- Create organizations
- Add users to organizations
- Configure custom claim injection

### 2. Cognito
- Create a Cognito User Pool
- Configure an app client
- Add Auth0 as an external OIDC IdP
- Configure claims and scopes

### 3. EKS
- Create the cluster
- Create the node group
- Install required add-ons
- Configure IRSA

### 4. Backend and OPA
- Build backend application
- Build OPA image
- Deploy both as containers in the same pod

### 5. Load Balancing
- Deploy internal ALB using ingress
- Connect API Gateway through VPC Link

### 6. Frontend
- Build and push frontend image
- Deploy to EKS
- Expose through internet-facing ALB
- Map domain through Route 53

### 7. Logging
- Deploy Fluent Bit
- Ship OPA logs to CloudWatch or OpenSearch

---

## Application Flow

```text
User
→ Frontend
→ Cognito Hosted UI
→ Auth0
→ Cognito JWT
→ API Gateway JWT Authorizer
→ Internal ALB
→ Backend Service
→ OPA Sidecar
→ Allow / Deny
```

---

## Future Enhancements

- Automate organization creation from email domain
- Move hardcoded URLs into ConfigMaps
- Expand logging in OpenSearch
- Add more granular ABAC rules in OPA
- Improve admin dashboard UI
- Add CI/CD pipeline for deployments
- Add audit trails for all role changes

---

## Notes

This project is a strong example of:

- centralized identity federation
- secure JWT-based access control
- Kubernetes-native deployment
- sidecar-based policy enforcement
- real AWS integration across authentication, networking, and observability

---

## Author

**Dipanshu Kudiyal**

---

## Repository

https://github.com/kudiyaldipanshu/CentralizedAuthorizationAndExternalIdpAuthencation
