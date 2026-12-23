"""Generates every Campus Canteen dataset. All records are synthetic: no real person is described.
Run from the repository root:  python datasets/make_data.py"""
from pathlib import Path
import json
import numpy as np, pandas as pd
rng = np.random.default_rng(2402)
OUT = Path(__file__).parent
N = 600

# --- students: mixed types, missing values, noise and a few outliers -------------
prog = rng.choice(["AI&DS","CSE","ECE","Mech","BBA"], N, p=[.3,.27,.18,.13,.12])
year = rng.integers(1,5,N)
hostel = rng.random(N) < .45
veg = rng.random(N) < .55
dist = np.where(hostel, rng.uniform(.1,.8,N), rng.gamma(3,3.2,N)+1).round(1)
visits = np.clip(rng.poisson(np.where(hostel,9,4)),0,20)
spend = (350 + visits*4.3*62 + rng.normal(0,260,N)).clip(80).round(0)
wait = np.clip(rng.normal(11,4,N),1,None).round(1)
sat = np.clip(np.round(4.6 - .13*wait + rng.normal(0,.7,N)),1,5)
logit = -1.6 + .22*visits + .75*(sat-3) - .05*dist
renew = (rng.random(N) < 1/(1+np.exp(-logit))).astype(int)
s = pd.DataFrame(dict(student_id=[f"S{i:04d}" for i in range(1,N+1)], programme=prog, year=year,
  hostel=np.where(hostel,"yes","no"), diet=np.where(veg,"veg","non-veg"), distance_km=dist,
  visits_per_week=visits, monthly_spend=spend, avg_wait_min=wait, satisfaction=sat, renewed=renew))
s.loc[rng.choice(N,6,replace=False),"monthly_spend"] *= 10          # typing errors: an extra zero
for c,p in dict(monthly_spend=.06,avg_wait_min=.08,satisfaction=.05,diet=.03).items():
    s.loc[rng.random(N)<p, c] = np.nan
s = pd.concat([s, s.sample(5,random_state=1)], ignore_index=True)   # duplicate rows
s.to_csv(OUT/"students.csv", index=False)

# --- orders: baskets with planted associations ------------------------------------
M = 3000
base = {"masala dosa":.24,"idli":.20,"vada":.10,"filter coffee":.22,"chai":.20,"samosa":.14,
        "veg thali":.24,"curd rice":.10,"lemon rice":.09,"buttermilk":.08,"banana":.07,"egg puff":.08}
rows=[]; dates = pd.date_range("2026-01-05","2026-05-29",freq="B")
for o in range(1,M+1):
    b={i for i,p in base.items() if rng.random()<p*.8}
    if "idli" in b and rng.random()<.55: b.add("vada")
    if "masala dosa" in b and rng.random()<.50: b.add("filter coffee")
    if "samosa" in b and rng.random()<.60: b.add("chai")
    if "veg thali" in b and rng.random()<.45: b.add("buttermilk")
    if not b: b={rng.choice(list(base))}
    d=dates[rng.integers(len(dates))]; sid=f"S{rng.integers(1,N+1):04d}"
    rows += [(o,d.date(),sid,i) for i in sorted(b)]
orders=pd.DataFrame(rows,columns=["order_id","date","student_id","item"])
orders.to_csv(OUT/"orders.csv",index=False)
js=[sorted(g) for _,g in orders.groupby("order_id")["item"]]
(OUT.parent/"assets"/"orders.json").write_text(json.dumps(js,separators=(",",":")))

# --- daily sales: trend + weekly season + AR(1) noise + drivers --------------------
d=pd.date_range("2025-01-01","2026-06-30"); n=len(d); t=np.arange(n)
dow=np.array([20,35,30,25,10,-60,-110])[d.dayofweek]
temp=(26+4*np.sin(2*np.pi*(d.dayofyear-30)/365)+rng.normal(0,1.2,n)).round(1)
rain=np.where(rng.random(n)<np.where(d.month.isin([6,7,8,9,10]),.45,.08),rng.gamma(2,6,n),0).round(1)
exam=((d.month.isin([5,12]))&(d.day<=15)).astype(int)
e=np.zeros(n)
for i in range(1,n): e[i]=.6*e[i-1]+rng.normal(0,14)
meals=(310+.12*t+dow-1.6*rain-45*exam+e).round().clip(20).astype(int)
pd.DataFrame(dict(date=d.date,meals_sold=meals,temp_c=temp,rain_mm=rain,exam_week=exam)).to_csv(OUT/"daily_sales.csv",index=False)

# --- ratings: low-rank taste structure --------------------------------------------
items=list(base); U=rng.normal(0,1,(200,3)); V=rng.normal(0,.75,(len(items),3))
R=np.clip(np.round(3.4+rng.normal(0,.3,(200,1))+rng.normal(0,.35,(1,len(items)))+U@V.T*.75+rng.normal(0,.35,(200,len(items)))),1,5).astype(int)
mask=rng.random(R.shape)<.5
pd.DataFrame([(f"S{u+1:04d}",items[i],R[u,i]) for u in range(200) for i in range(len(items)) if mask[u,i]],
  columns=["student_id","item","rating"]).to_csv(OUT/"ratings.csv",index=False)
pd.DataFrame([("masala dosa",1,1,0,0),("idli",1,0,0,0),("vada",1,1,0,0),("filter coffee",0,0,1,0),("chai",0,0,1,0),("samosa",0,1,0,0),
 ("veg thali",0,0,0,1),("curd rice",0,0,0,1),("lemon rice",0,1,0,1),("buttermilk",0,0,1,0),("banana",0,0,0,0),("egg puff",0,1,0,0)],
 columns=["item","breakfast","spicy_or_fried","drink","rice_meal"]).to_csv(OUT/"items.csv",index=False)

# --- survey: 9 questions driven by 3 hidden factors --------------------------------
F=rng.normal(0,1,(400,3)); L=np.zeros((9,3))
L[0:3,0]=[.85,.8,.7]; L[3:6,1]=[.8,.85,.65]; L[6:9,2]=[.75,.8,.7]
X=F@L.T+rng.normal(0,.5,(400,9))
q=["taste","freshness","variety","queue_speed","billing_speed","seating","price_fair","portion_size","offers"]
pd.DataFrame(np.clip(np.round(3+X),1,5).astype(int),columns=q).to_csv(OUT/"survey.csv",index=False)

# --- reviews: template-built text ---------------------------------------------------
pos=["the {i} was fresh and hot","really tasty {i} today","quick service and good {i}","{i} is value for money","friendly staff and clean tables","loved the {i}"]
neg=["the {i} was cold and stale","waited too long for {i}","{i} is overpriced now","rude staff and dirty tables","the {i} was not good","tasteless {i} again"]
mix=["{i} was fine but the queue was long","average {i} nothing special"]
rv=[]
for k in range(1,501):
    y=int(rng.random()<.58); pool=(pos if y else neg)
    parts=[str(rng.choice(pool)).format(i=rng.choice(items))]
    if rng.random()<.5: parts.append(str(rng.choice(pool)).format(i=rng.choice(items)))
    if rng.random()<.25: parts.append(str(rng.choice(mix)).format(i=rng.choice(items)))
    rv.append((k," and ".join(parts).capitalize()+str(rng.choice([".","!","..."])),"positive" if y else "negative"))
pd.DataFrame(rv,columns=["review_id","text","sentiment"]).to_csv(OUT/"reviews.csv",index=False)

# --- pickups: where and when parcels are collected (metres on a campus grid) --------
c=np.array([[120,80],[420,300],[250,520]]); hr=[9,13,17]; r=[]
for k,(p,h) in enumerate(zip(c,hr)):
    xy=rng.normal(p,28,(130,2)); hh=np.clip(rng.normal(h,1,130).round(),7,21)
    r+=[(int(a),round(x,1),round(y,1)) for a,(x,y) in zip(hh,xy)]
r+=[(int(a),round(x,1),round(y,1)) for a,x,y in zip(rng.integers(7,22,40),rng.uniform(0,600,40),rng.uniform(0,600,40))]
pd.DataFrame(r,columns=["hour","x_m","y_m"]).sample(frac=1,random_state=3).to_csv(OUT/"pickups.csv",index=False)
