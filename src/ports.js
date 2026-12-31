const range = (prefix, name, count) =>
	Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i + 1}`, label: `${name} ${i + 1}` }))

const PORTS = [...range('A', 'Analogue', 8), ...range('D', 'Dante', 16)]

/** The labels and locks only exist in this module, the DIO8008R doesn't know them */
export class Ports {
	sources = PORTS.map((port) => ({ ...port }))
	destinations = PORTS.map((port) => ({ ...port }))
	#locked = new Set()

	isLocked(destination) {
		return this.#locked.has(destination)
	}

	/** @param {'0' | '1' | 't'} lock unlock, lock or toggle */
	setLock(destination, lock) {
		if (lock === '1' || (lock === 't' && !this.isLocked(destination))) this.#locked.add(destination)
		else this.#locked.delete(destination)
	}

	getVariables() {
		const variables = []
		for (const { id } of this.destinations)
			variables.push([`lock_state_${id}`, `Lock state ${id}`, this.isLocked(id) ? 1 : 0])
		for (const { id, label } of this.sources) variables.push([`label_source_${id}`, `Label source ${id}`, label])
		for (const { id, label } of this.destinations)
			variables.push([`label_dest_${id}`, `Label destination ${id}`, label])
		return {
			definitions: Object.fromEntries(variables.map(([id, name]) => [id, { name }])),
			values: Object.fromEntries(variables.map(([id, , value]) => [id, value])),
		}
	}
}
