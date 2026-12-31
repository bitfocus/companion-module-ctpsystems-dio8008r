export function getActions(instance) {
	const { sources, destinations } = instance.ports
	const dropdown = (id, label, choices, initial = choices[0].id) => ({
		type: 'dropdown',
		id,
		label,
		default: initial,
		choices,
	})
	const level = (id) => ({ type: 'number', id, label: 'Level (dB)', default: 0, min: -12, max: 12 })
	const newLabel = (id) => ({ type: 'textinput', id, label: 'New label', default: '', useVariables: true })

	const connect = (source, destination, on) => {
		if (instance.ports.isLocked(destination))
			instance.log('warn', `${destination} is locked, so its routing was not changed`)
		else instance.device?.connect(source, destination, on)
	}
	const setLabel = (ports, id, text) => {
		const port = ports.find((port) => port.id === id)
		const label = text.trim()
		if (!port || !label) {
			instance.log('warn', `The label of ${id} can't be empty`)
			return
		}
		port.label = label
		instance.portsChanged()
	}

	return {
		crosspoint: {
			name: 'Connect',
			options: [dropdown('source', 'Source', sources), dropdown('destination', 'Destination', destinations, 'D1')],
			callback: ({ options }) => connect(options.source, options.destination, true),
		},
		disconnect: {
			name: 'Disconnect',
			options: [
				dropdown('disconnect_source', 'Source', sources),
				dropdown('disconnect_destination', 'Destination', destinations, 'D1'),
			],
			callback: ({ options }) => connect(options.disconnect_source, options.disconnect_destination, false),
		},
		lock: {
			name: 'Set destination lock',
			description: 'Stops the Connect and Disconnect actions of this connection from changing the destination',
			options: [
				dropdown('lock_destination', 'Destination', destinations),
				dropdown('lock', 'Set', [
					{ id: '1', label: 'Lock Destination' },
					{ id: '0', label: 'Unlock Destination' },
					{ id: 't', label: 'Toggle Lock' },
				]),
			],
			callback: ({ options }) => {
				instance.ports.setLock(options.lock_destination, options.lock)
				instance.portsChanged()
			},
		},
		input_level: {
			name: 'Adjust input level',
			options: [dropdown('input_level_port', 'Input', sources), level('input_level')],
			callback: ({ options }) => instance.device?.setInputLevel(options.input_level_port, options.input_level),
		},
		output_level: {
			name: 'Adjust output level',
			options: [dropdown('output_level_port', 'Output', destinations), level('output_level')],
			callback: ({ options }) => instance.device?.setOutputLevel(options.output_level_port, options.output_level),
		},
		status: {
			name: 'Write the routing and levels to the log',
			options: [],
			callback: () => instance.device?.logStatus(),
		},
		user_source_label: {
			name: 'Change source label',
			options: [dropdown('source_label_port', 'Port', sources), newLabel('source_label_text')],
			callback: ({ options }) => setLabel(instance.ports.sources, options.source_label_port, options.source_label_text),
		},
		user_dest_label: {
			name: 'Change destination label',
			options: [dropdown('dest_label_port', 'Port', destinations), newLabel('dest_label_text')],
			callback: ({ options }) =>
				setLabel(instance.ports.destinations, options.dest_label_port, options.dest_label_text),
		},
		reset: {
			name: 'Reset',
			options: [
				dropdown('reset', 'Action', [
					{ id: 'all off', label: 'Reset all routing' },
					{ id: 'all zero', label: 'Reset all levels to zero' },
				]),
			],
			callback: ({ options }) => instance.device?.reset(options.reset),
		},
	}
}
