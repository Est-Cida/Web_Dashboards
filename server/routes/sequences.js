/**
 * Sequences Router
 * Mounts all /api/sequences endpoints
 */
import { Router } from 'express'
import {
  getSequences,
  getStats,
  getByCountry,
  getByVariant,
  getByYear,
  getBySubregion,
  getLineageByCountry,
  getMapData,
  getFilterOptions,
} from '../controllers/sequencesController.js'

const router = Router()

router.get('/',                  getSequences)
router.get('/stats',             getStats)
router.get('/by-country',        getByCountry)
router.get('/by-variant',        getByVariant)
router.get('/by-year',           getByYear)
router.get('/by-subregion',      getBySubregion)
router.get('/lineage-by-country',getLineageByCountry)
router.get('/map-data',          getMapData)
router.get('/filters',           getFilterOptions)

export default router
