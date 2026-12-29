"""独立核算，使用有理数与整数分。"""
from fractions import Fraction
import csv
from pathlib import Path

def split(amount, weights):
    if set(weights)!=set("ABC") or any(v is None or v=="" for v in weights.values()):
        raise ValueError("缺失权重")
    weights={k:int(v) for k,v in weights.items()}
    if min(weights.values())<0 or not sum(weights.values()):
        raise ValueError("权重不能为负或全零")
    exact={k:Fraction(amount*v,sum(weights.values())) for k,v in weights.items()}
    result={k:int(x) for k,x in exact.items()}
    for k in sorted(weights,key=lambda k:(result[k]-exact[k],k))[:amount-sum(result.values())]:
        result[k]+=1
    assert sum(result.values())==amount
    return result

if __name__=="__main__":
    with Path(__file__).with_name("ledger.csv").open(encoding="utf-8-sig") as f:
        rows=list(csv.DictReader(f))
    for month in sorted({r["month"] for r in rows}):
        cats={}
        totals=dict.fromkeys("ABC",0)
        cost=0
        for r in rows:
            if r["month"]!=month:continue
            amount=int(r["cents"])
            cost+=amount
            cat=r["category"]
            cats[cat]=cats.get(cat,0)+amount
            parts=split(amount,{k:r[k] for k in totals})
            for k in totals:totals[k]+=parts[k]
            print(r["id"],parts)
        assert cost==sum(cats.values())==sum(totals.values())
        print(month,cost,cats,totals)
    assert list(split(10001,dict.fromkeys("CBA",1)).values())==[3333,3334,3334]
    assert sum(split(0,dict.fromkeys("ABC",1)).values())==0
    for v in ("",0,-1):
        try:split(1,dict.fromkeys("ABC",v))
        except ValueError as err:print(err)
        else:raise AssertionError(v)
