FROM alpine:3.19

RUN apk add --no-cache wget ca-certificates

RUN wget -q -O /usr/local/bin/opa \
    https://github.com/open-policy-agent/opa/releases/download/v1.15.0/opa_linux_amd64_static \
    && chmod +x /usr/local/bin/opa && mkdir -p /var/log/opa /policies

COPY policy.rego /policies/

COPY config.yaml /config/

CMD ["sh", "-c", \
     "opa run --server \
               --addr=0.0.0.0:8181 \
               --log-level=info \
               --log-format=json \
               --config-file=/config/config.yaml \
               /policies 2>&1 | tee -a /var/log/opa/decisions.log"]
