import type { Case } from '../types.ts'
import { kopiTerakhir } from './kopi-terakhir.ts'
import { naskahBulanSabit } from './naskah-bulan-sabit.ts'
import { sinyalMati } from './sinyal-mati.ts'

export const cases: Case[] = [kopiTerakhir, naskahBulanSabit, sinyalMati]
export const findCase = (id: string) => cases.find((c) => c.id === id)
