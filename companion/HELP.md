# CTP Systems DIO8008R and DIO8008RX

Controls the DIO8008R and DIO8008RX Dante audio routers, with 16 Dante and 8 analogue inputs and outputs. The [manual](https://www.ctpsystems.co.uk/pinouts/DIO8008R%20manual.pdf) describes the device.

## Configuration

- **Address**: the IP address or hostname of the control port. This is not the Dante port.
- **Port**: 10001 by default. It is normally fixed.

## Actions

- **Connect** and **Disconnect** a source and a destination.
- **Set destination lock**: stops this connection from changing the routing of a destination. Other controllers can still change it.
- **Adjust input level** and **Adjust output level**: from -12 to +12 dB.
- **Change source label** and **Change destination label**: the names that are shown in Companion.
- **Write the routing and levels to the log**
- **Reset**: switches all routing off, or sets all levels to zero.

Labels and locks are kept in Companion only, and return to their defaults when the connection restarts.

## Variables

- `label_source_A1` to `label_source_A8` and `label_source_D1` to `label_source_D16`
- `label_dest_A1` to `label_dest_A8` and `label_dest_D1` to `label_dest_D16`
- `lock_state_A1` to `lock_state_A8` and `lock_state_D1` to `lock_state_D16`: 1 when the destination is locked.
