import { DEFAULT_PORT } from './config.js'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the port was text
	(_context, { config }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		return result
	},
]
