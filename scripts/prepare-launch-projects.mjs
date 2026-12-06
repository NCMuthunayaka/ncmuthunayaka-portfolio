import { writeFile } from 'node:fs/promises'
import { fallbackProjects } from '../frontend/src/lib/content.mjs'
const projects = fallbackProjects.map(p => ({ _id: `drafts.project-${p.slug}`, _type: 'project', title: p.title, slug: { _type: 'slug', current: p.slug }, summary: p.description, problem: p.problem, role: p.contribution, result: p.result, stack: p.tags, category: p.category, featured: true, repoURL: p.repo, ...(p.demo ? { demoURL: p.demo } : {}), attribution: p.attribution, stage: 'complete' }))
Object.assign(projects[0], {
  role: 'I implemented harvest-volume forecasting with LightGBM, price forecasting using SARIMAX and LightGBM, the Supply Pressure Index, and a linear-programming optimizer for crop-area and storage planning.',
  attribution: 'DARKBITE team project. Rashmika H.G.K. contributed to dashboards, model-evaluation screens, authentication, farmer/officer features, API integration and tests. Heshan Deemantha contributed to deployment infrastructure, CI, Docker and Railway configuration, API clients, authentication and frontend improvements. These owner-supplied summaries are not an exhaustive allocation of work. Deployment responsibilities remain to be clarified.',
  result: 'Owner-reported walk-forward backtests (data version 7fd582fe) used at least 36 months of training data, six-month steps and one- to three-month horizons. One-month price WAPE: chilli 10.08% versus SARIMAX 13.23%; big onion 14.74% versus 33.34%. Chilli supply WAPE: 14.29% versus seasonal naive 19.47%. Big-onion supply used the stronger seasonal-naive baseline. Preliminary: model selection and scoring shared a validation window; some supply inputs were planned or modelled. The scoreboard has not been independently verified. These are not independent test results or guarantees of future performance.',
  decisions: 'LightGBM captures nonlinear relationships in lagged prices, weather and tabular features. SARIMAX and seasonal naive provide benchmarks; the system uses a baseline when it outperforms ML.',
  improvements: ['Separate selection from final testing and publish a reproducible evaluation.', 'Collect verified district-level planting and harvest observations.', 'Calibrate crop-specific intervals and evaluate each forecast horizon separately.'],
})
const gnss = projects.find(p => p.slug.current === 'gnss-gaussian-sld99-processor')
Object.assign(gnss, {
  title: 'GNSS Gaussian SLD99 Processor',
  summary: 'A Python desktop application that filters GNSS coordinate outliers, calculates a PDOP-weighted position and transforms WGS84 coordinates to Sri Lanka’s SLD99 grid.',
  problem: 'Process and inspect GNSS observations through coordinate filtering, weighted position estimates and grid transformation. Surveying and research are potential uses; a specific deployed user group has not been established.',
  role: 'Owner-reported full-project implementation: the Tkinter desktop UI, gLAB .out parser, iterative Gaussian outlier filtering, PDOP-weighted mean calculations, SLD99 coordinate transformer, statistical helpers, and coordinate-scatter, Gaussian-fit and sigma-zone plots.',
  attribution: 'The owner reports building the full project. No teammate contributions or third-party code/tutorial credits were identified in the supplied repository summary. The implementation references Ghilani’s outlier-rejection method and EPSG coordinate-system definitions, and uses third-party Python libraries. This is owner-supplied attribution, not independent provenance verification.',
  stack: ['Python', 'Tkinter', 'NumPy', 'pandas', 'Matplotlib'],
  repoURL: 'https://github.com/NCMuthunayaka/gnss_gaussian_sld99__processor',
  stage: 'complete',
  result: 'Developed desktop workflow for gLAB .out input, with calculated results and plots shown in the application. The supplied source summary reports a Leica/Trimble .csys parameter comparison with differences under 0.001 m. This is an unverified source-comment claim, not demonstrated positional accuracy: no supporting automated test suite or sample comparison results were supplied.',
  decisions: 'Use iterative Gaussian thresholds to reject coordinate outliers and PDOP weighting to estimate a position. Transform WGS84 coordinates into the SLD99 grid and inspect the observations using scatter, Gaussian-fit and sigma-zone plots.',
  improvements: ['Add reproducible reference-coordinate tests and publish their inputs, outputs and tolerances.', 'Document and test input-format support: the main GUI uses gLAB .out; CSV support is mentioned but not established here.', 'Clarify licensing and third-party attribution before distribution.'],
})
delete gnss.demoURL
projects.push(
  { _id: 'drafts.project-learnify', _type: 'project', title: 'WhisperHive', slug: { _type: 'slug', current: 'whisperhive' }, summary: 'A student productivity platform, formerly known as Learnify.', stage: 'complete', stack: ['React', 'Flask', 'MySQL', 'OpenAI API'], repoURL: 'https://github.com/NCMuthunayaka/Learnify-Web-capstone', role: 'Individual contribution details are awaiting owner review.', featured: false },
  { _id: 'drafts.project-wadalink', _type: 'project', title: 'WadaLink', slug: { _type: 'slug', current: 'wadalink' }, summary: 'An AI service marketplace with equipment rental, currently in progress.', stage: 'in-progress', repoURL: 'https://github.com/NCMuthunayaka/WadaLink', role: 'Individual contribution details are awaiting owner review.', featured: false },
)
await writeFile('studio/launch-project-drafts.ndjson', projects.map(p => JSON.stringify(p)).join('\n') + '\n')
console.log('Prepared four project drafts locally. Nothing uploaded or published. Import without replacement to preserve existing CMS work.')
