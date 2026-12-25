"""Prints this computer's address on the local network. Nothing is sent."""

import socket

with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
    try:
        # choosing a route is enough to know which address would be used
        probe.connect(('192.0.2.1', 80))
        print(probe.getsockname()[0])
    except OSError:
        print('localhost')
