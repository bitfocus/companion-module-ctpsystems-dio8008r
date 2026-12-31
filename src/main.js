import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { Ports } from './ports.js'
import { Router } from './router.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class DIO8008RInstance extends InstanceBase {
	/** @type {Router | undefined} */
	device
	ports = new Ports()

	async init(config) {
		this.setVariableDefinitions(this.ports.getVariables().definitions)
		this.portsChanged()
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Router(
			{ host: config.host, port: config.port || DEFAULT_PORT },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	/** The labels are shown in the dropdowns of the actions */
	portsChanged() {
		this.setVariableValues(this.ports.getVariables().values)
		this.setActionDefinitions(getActions(this))
	}
}
