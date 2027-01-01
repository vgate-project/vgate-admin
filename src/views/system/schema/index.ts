import type { CategoryDef } from './types'
import { systemCat } from './system'
import { usersCat } from './users'
import { securityCat } from './security'
import { emailCat } from './email'
import { paymentCat } from './payment'
import { subscriptionCat } from './subscription'
import { telegramCat } from './telegram'

export const categories: CategoryDef[] = [systemCat, usersCat, securityCat, emailCat, paymentCat, subscriptionCat, telegramCat]
