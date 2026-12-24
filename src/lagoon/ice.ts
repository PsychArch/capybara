import { season } from '../art/climate.ts'

/** In winter the lagoon freezes, so capybaras skate on it instead of swimming. */
export const frozen = () => season.level === 'winter'
