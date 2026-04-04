FROM fluent/fluent-bit:5.0

# Copy configs into the image
COPY fluent-bit.conf /fluent-bit/etc/fluent-bit.conf
COPY parsers.conf    /fluent-bit/etc/parsers.conf

# cloudwatch_logs plugin is built-in — no extra install needed
EXPOSE 2020

CMD ["/fluent-bit/bin/fluent-bit","-c","/fluent-bit/etc/fluent-bit.conf"]
