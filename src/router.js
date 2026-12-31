import { InstanceStatus, TCPHelper } from '@companion-module/base'

export class Router {
	#tcp
	#events
	#received = ''

	/**
	 * @param {{ host: string, port: number }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, port }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the DIO8008R')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onLog('debug', `Network error: ${err.message}`))
		this.#tcp.on('connect', () => (this.#received = ''))
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	connect(source, destination, on) {
		this.#send(`${source}>${destination}${on ? 'On' : 'Off'}`)
	}

	setInputLevel(source, level) {
		this.#send(`I ${source}=${level}`)
	}

	setOutputLevel(destination, level) {
		this.#send(`O ${destination}=${level}`)
	}

	/** @param {'all off' | 'all zero'} what */
	reset(what) {
		this.#send(what)
	}

	logStatus() {
		this.#send('status')
	}

	#send(command) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#tcp.sendAsync(`${command}\r\n`).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#receive(text) {
		const lines = (this.#received + text).split(/[\r\n]+/)
		this.#received = lines.pop()
		for (const line of lines) {
			if (line === '???') this.#events.onLog('warn', 'The DIO8008R did not understand a command')
			else if (line && line !== 'OK') this.#events.onLog('info', line)
		}
	}
}
