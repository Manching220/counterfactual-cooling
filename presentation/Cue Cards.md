# Emergency Cue Cards — Final Presentation

One card per slide. If you forget the script, read the opening line, then follow the cue words — they match the words on the slide.

<div class="card">

### 1 · Counterfactual Cooling (title) · 0:20

- Counterfactual Cooling
- where to plant
- residents
- model-based cooling

**Opening line:** Good afternoon. My project is called Counterfactual Cooling.

**Transition:** By cooling benefits, I mean how much surface cooling residents could get, based on a model.

</div>

<div class="card">

### 2 · Is the Hottest Place the Best Place to Plant Trees? · 0:45

- hot areas
- uneven canopy
- where people live
- maps do not match

**Opening line:** Let me start with the city. The left map shows summer surface temperature.

**Transition:** So the hottest place is not always the best place to plant trees.

</div>

<div class="card">

### 3 · From Urban Heat Mapping to Planting Decisions · 0:35

- RQ1 prediction
- RQ2 cooling + history
- RQ3 strategies + locations

**Opening line:** I answer the main question with three research questions.

**Transition:** Third, which planting strategy gives the greatest benefit, and where should we plant?

</div>

<div class="card">

### 4 · Understanding Philadelphia · 0:30

- 100 m grid
- 35,230 cells
- 1.59 million
- public data

**Opening line:** The study area is the City of Philadelphia.

**Transition:** All the data are public.

</div>

<div class="card">

### 5 · From Urban Data to Planting Recommendations · 0:40

- urban data
- U-Net
- LightGBM
- add canopy
- check history
- 8 strategies
- map

**Opening line:** Here is the research framework. I start with urban data.

**Transition:** Finally, I map the recommended locations.

</div>

<div class="card">

### 6 · Mapping Trees and Predicting Surface Temperature · 1:10

- U-Net: image → canopy
- IoU 0.699
- LightGBM: features → temperature
- change canopy
- R² 0.862, 1.66 °C

**Opening line:** Now the two models. The U-Net is a deep learning model.

**Transition:** Once the model is trained, I can change the amount of tree canopy and estimate how surface temperature might change.

</div>

<div class="card">

### 7 · How Reliable Are the Cooling Estimates? · 0:55

- 2008→2018
- −0.652 vs −0.359
- 1.8×
- partly consistent
- not causal

**Opening line:** But how reliable are these cooling estimates? I compared the model with real canopy changes from 2008 to 2018.

**Transition:** I treat the model numbers as scenario estimates, not proven causal effects.

</div>

<div class="card">

### 8 · Estimating Cooling and Allocating New Canopy · 0:50

- max +20 pp
- area budget, not money
- score → fill top cells
- same model
- residents × cooling

**Opening line:** Next, how do I add canopy and choose locations?

**Transition:** This gives person-degrees, a comparison index, not felt temperature.

</div>

<div class="card">

### 9 · Which Planting Strategy Provides the Greatest Benefit? · 1:10

- same cells, budget, model
- 695k / 689k / 662k
- population leads
- hottest cells = few people

**Opening line:** This is the main result. All eight strategies use the same cells, the same budget and the same model.

**Transition:** Where people live is very important.

</div>

<div class="card">

### 10 · Where Should Philadelphia Plant Trees? · 1:05

- Population × Heat, 200 ha
- dense, hot, few trees
- Lower Moyamensing, Cobbs Creek, Upper Kensington
- top 10 > half
- 430 shared cells

**Opening line:** So, where should Philadelphia plant trees? This map shows the Population times Heat plan at 200 hectares.

**Transition:** These are preliminary recommendations, not a final planting plan.

</div>

<div class="card">

### 11 · What Can Urban Planners Learn from This Study? · 0:45

- ML supports mapping
- check estimates
- population is key
- not only hottest
- thank you

**Opening line:** To conclude, three lessons. First, machine learning can support canopy mapping and temperature prediction.

**Transition:** Thank you.

</div>

