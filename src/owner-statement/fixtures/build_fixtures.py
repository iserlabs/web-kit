#!/usr/bin/env python3
"""Writes invented figures into the four `owner-statement/1` contract fixtures.

Usage: python3 build_fixtures.py [--check]

This repo is public, so nothing here may come from a real statement. Every stay, night, rate, fee
and dollar is drawn from a fixed seed, and every total is added up from those draws, so the fixtures
foot the way a real statement does. The script reads only the fixture files themselves (for their
wording and shape) and never a catalog or an export. Running it twice writes the same files.
`--check` changes nothing and exits 1 when a fixture's figures are not the ones this script invents.

Never paste a real figure into a fixture or a test: change the seed or the ranges below instead.
"""
import json
import pathlib
import random
import sys

HERE = pathlib.Path(__file__).resolve().parent
OCTOBER = 31


def load(name):
    return json.loads((HERE / f"{name}.json").read_text())


def usd(c):
    return f"${abs(c) / 100:,.2f}"


def paren(c):
    return f"({usd(c)})"


def share_of(cents, pct):
    """A percent of whole cents, rounded half up."""
    return (cents * pct + 50) // 100


def occupancy(nights, units):
    return round(nights * 100 / (units * OCTOBER), 1)


def months(model, values):
    for r, v in zip(model["summary"]["rows"], values, strict=True):
        r["month"] = v


def glance(model, pairs):
    """The email's at-a-glance rows: (this month, last month), money or percent as the row has it."""
    for r, (now, last) in zip(model["email"]["summary"], pairs, strict=True):
        a, b = ("pct", "lastPct") if "pct" in r else ("month", "last")
        r[a], r[b] = now, last


def stats(model, stays, nights, occ, last_stays, last_nights, last_occ):
    s = model["stats"]
    s.update(stays=stays, nights=nights, occupancyPct=occ)
    s["last"].update(stays=last_stays, nights=last_nights, occupancyPct=last_occ)


# --------------------------------------------------------------------------- Sun Mountain
def sun_mountain():
    rnd = random.Random("sun-mountain sample")
    m = load("sun-mountain")
    fee_pct = 20
    g = m["groups"][0]
    dates = [("Oct 2 to 5", 3), ("Oct 6 to 10", 4), ("Oct 11 to 14", 3), ("Oct 16 to 18", 2),
             ("Oct 20 to 24", 4), ("Oct 30 to Nov 2", 3)]
    tot = {"nights": 0, "revenue": 0, "cleaning": 0, "fee": 0, "share": 0}
    for r, (label, nights) in zip(g["rows"], dates, strict=True):
        revenue = nights * rnd.randint(17000, 24000)
        cleaning = rnd.randint(18000, 21000)
        net = revenue - cleaning
        fee = share_of(net, fee_pct)
        share = net - fee
        detail = []
        if r["cells"]["channel"] == "Booking.com":
            tax = rnd.randint(9000, 12000)
            detail += [{"label": "Guest paid, tax included", "cents": revenue + tax},
                       {"label": "Booking.com collected tax, passed through", "cents": -tax}]
        detail += [{"label": "Booked revenue", "cents": revenue},
                   {"label": "Cleaning", "cents": -cleaning},
                   {"label": "Net", "cents": net, "strong": True},
                   {"label": f"Management fee, {fee_pct}%", "cents": -fee},
                   {"label": "Your share", "cents": share, "strong": True}]
        r["cells"].update(dates=label, nights=nights, revenue=revenue, share=share)
        r["detail"] = detail
        for k, v in (("nights", nights), ("revenue", revenue), ("cleaning", cleaning), ("fee", fee),
                     ("share", share)):
            tot[k] += v
    g["subtotal"] = {"label": f"{len(dates)} stays", "cells": {k: tot[k] for k in ("nights", "revenue", "share")}}
    g["note"] = f"Cleaning is inside each line; our fee is {fee_pct}% of net on every stay."

    costs = [rnd.randint(11000, 15000), rnd.randint(2000, 3000), rnd.randint(5000, 6000)]
    for r, c in zip(m["costs"]["rows"], costs, strict=True):
        r["cents"] = -c
    m["costs"]["rows"][0]["number"] = "000001-R-0001 and 000002-R-0002"
    m["costs"]["subtotal"]["cents"] = -sum(costs)

    paid = tot["share"] - sum(costs)
    months(m, [tot["revenue"], -tot["cleaning"] - sum(costs), -tot["fee"], paid])
    m["summary"]["rows"][2]["label"] = f"Fees: management, {fee_pct}%"
    m["moves"]["cents"] = paid
    m["moves"]["sentence"] = f"We are sending you {usd(paid)} for October by bank transfer on November 2, 2026."
    m["attention"][1] = "Your own stay, October 25 to 29, is held on the calendar with no revenue and no fee."
    m["attention"][2] = ("Rented duvet covers were billed because the house's own were short: "
                         f"{paren(costs[1])} and {paren(costs[2])}.")
    last_revenue, last_out = rnd.randint(480000, 520000), rnd.randint(220000, 240000)
    occ = occupancy(tot["nights"], 1)
    glance(m, [(tot["revenue"], last_revenue), (paid - tot["revenue"], -last_out),
               (paid, last_revenue - last_out), (occ, 70.0)])
    stats(m, len(dates), tot["nights"], occ, 7, 21, 70.0)
    return m


# --------------------------------------------------------------------------- Palisade
def palisade():
    rnd = random.Random("palisade sample")
    m = load("palisade")
    fee_pct, cleaning = 20, 9000
    g = m["groups"][0]
    dates = [("Oct 1 to 3", 2, 2), ("Oct 5 to 8", 3, 6), ("Oct 12 to 14", 2, 13), ("Oct 15 to 19", 4, 16),
             ("Oct 20 to 29", 9, 21)]
    nights_all = revenue_all = fee_all = 0
    for r, (label, nights, paid_on) in zip(g["rows"], dates, strict=True):
        revenue = nights * rnd.randint(14000, 19000)
        fee = share_of(revenue, fee_pct)
        r["cells"].update(dates=label, nights=nights, payout=fee + cleaning, fee=fee)
        r["detail"] = [{"label": f"Paid to us by Airbnb, Oct {paid_on}", "cents": fee + cleaning},
                       {"label": "Cleaning payout, passed to the cleaner", "cents": -cleaning},
                       {"label": f"Our fee, {fee_pct}% of room revenue", "cents": -fee, "strong": True},
                       {"label": "Room revenue", "cents": revenue}]
        nights_all, revenue_all, fee_all = nights_all + nights, revenue_all + revenue, fee_all + fee
    stays = len(dates)
    cleaning_all = stays * cleaning
    collected = fee_all + cleaning_all
    g["property"] = f"200 Oak Street: {stays} stays, {nights_all} nights"
    g["subtotal"]["cells"] = {"nights": nights_all, "payout": collected, "fee": fee_all}
    g["note"] = f"Cleaning payout on every stay, shown once: {stays} at {paren(cleaning)}, {paren(cleaning_all)} in all."
    months(m, [collected, -cleaning_all, -fee_all, 0])
    m["summary"]["rows"][2]["label"] = f"Fees: our management fee, {fee_pct}%"
    m["moves"]["sentence"] = (f"Nothing moves between us for October: our {fee_pct}% fee, {usd(fee_all)}, "
                              "came out of Airbnb's co-host payout.")

    turns, cleaner = 6, 54000
    covered = cleaner - cleaning_all
    costs = [cleaner, rnd.randint(12000, 15000), rnd.randint(30000, 40000)]
    for r, c in zip(m["costs"]["rows"], costs, strict=True):
        r["cents"] = c
    m["costs"]["rows"][0]["note"] = f"{turns} turnovers, paid November 1. {usd(covered)} covered by us."
    refund = rnd.randint(30000, 40000)
    m["attention"] = [
        (f"The Vrbo stay, October 9 to 11 is not on this statement. Vrbo is holding payment, and a refund of up to "
         f"{usd(refund)} is still to be settled."),
        (f"The cleaner's invoice 5, {usd(cleaner)} for {turns} turnovers, was paid on November 1. The {usd(covered)} "
         "above the cleaning payouts is ours, not billed to you."),
    ]
    last_revenue = rnd.randint(400000, 450000)
    last_fee = share_of(last_revenue, fee_pct)
    occ = occupancy(nights_all, 1)
    glance(m, [(revenue_all, last_revenue), (fee_all, last_fee),
               (revenue_all - fee_all, last_revenue - last_fee), (occ, 80.0)])
    stats(m, stays, nights_all, occ, 9, 24, 80.0)
    return m


# --------------------------------------------------------------------------- Columbus
def columbus():
    rnd = random.Random("columbus sample")
    m = load("columbus")
    fee_pct, turn, turn_small = 12, 5000, 3000
    host = turnovers = stays_all = nights_all = units = 0
    for g in m["groups"]:
        sums = {"stays": 0, "nights": 0, "net": 0}
        for r in g["rows"]:
            stays = rnd.randint(3, 11)
            nights = stays + rnd.randint(2, 9)
            net = nights * rnd.randint(12500, 17500)
            r["cells"].update(stays=stays, nights=nights, net=net)
            turnovers += stays * (turn_small if r["cells"]["suite"].startswith("52-406") else turn)
            for k, v in (("stays", stays), ("nights", nights), ("net", net)):
                sums[k] += v
            units += 1
        g["subtotal"]["cells"] = sums
        host, stays_all, nights_all = host + sums["net"], stays_all + sums["stays"], nights_all + sums["nights"]
    m["groups"][0]["note"] = (f"Turnovers are ${turn // 100} a stay, and ${turn_small // 100} in 52-406, "
                              "set out once on the summary.")
    tax, uncollected = rnd.randint(60000, 90000), rnd.randint(40000, 70000)
    fee = share_of(host - tax - uncollected - turnovers, fee_pct)
    total = host - uncollected - turnovers - fee
    months(m, [host, -tax, -uncollected, -turnovers, -fee, tax, total, -fee])
    m["summary"]["rows"][4]["label"] = f"Fees: management, {fee_pct}%"
    m["moves"]["cents"] = fee
    m["moves"]["sentence"] = (f"Your October total is {usd(total)}, and our management fee is {usd(fee)} by check, "
                              "due date not set yet.")
    m["attention"] = [
        (f"89-201, Oct 10 to 13: {usd(rnd.randint(40000, 50000))} was paid to us directly. We send it to you on its "
         "own, apart from your fee check."),
        f"52-202: a {usd(rnd.randint(20000, 29000))} Expedia charge is held, pending a refund decision.",
    ]
    occ = occupancy(nights_all, units)
    glance(m, [(host, rnd.randint(3800000, 4200000)), (fee, None), (total, None), (occ, None)])
    stats(m, stays_all, nights_all, occ, 130, 270, None)
    return m


# --------------------------------------------------------------------------- Xenia
def xenia():
    rnd = random.Random("xenia sample")
    m = load("xenia")
    share_pct = 40
    g = m["groups"][0]
    units = ["101, 2 BR", "102, 1 BR", "103, 2 BR", "201, 1 BR", "202, 1 BR", "203, 1 BR"]
    clean = {"2 BR": 9000, "1 BR": 7000}
    sums = {"stays": 0, "nights": 0, "payout": 0, "net": 0}
    for r, unit in zip(g["rows"], units, strict=True):
        stays = rnd.randint(3, 9)
        nights = min(stays * 2 + rnd.randint(1, 9), OCTOBER - 2)
        payout = nights * rnd.randint(11000, 15000)
        cleaning = stays * clean[unit.split(", ")[1]]
        net = payout - cleaning
        r["cells"] = {"unit": unit, "stays": stays, "nights": nights, "payout": payout, "net": net}
        r["detail"] = [{"label": "Payouts, Airbnb and Vrbo", "cents": payout},
                       {"label": "Cleaning, flat rate per stay", "cents": -cleaning},
                       {"label": "Net after costs", "cents": net, "strong": True}]
        for k, v in (("stays", stays), ("nights", nights), ("payout", payout), ("net", net)):
            sums[k] += v
    g["property"] = f"The Euclid Grand: {len(units)} apartments, {sums['stays']} stays"
    g["subtotal"]["cells"] = sums
    g["note"] = (f"Cleaning on every stay at one flat rate, shown once: ${clean['2 BR'] // 100} for a 2-bedroom and "
                 f"${clean['1 BR'] // 100} for a 1-bedroom.")

    payout, net = sums["payout"], sums["net"]
    last_payout, last_cleaning = rnd.randint(800000, 950000), rnd.randint(130000, 160000)
    last_net = last_payout - last_cleaning
    opening, share = share_of(last_net, share_pct), share_of(net, share_pct)
    owed = opening + share
    months(m, [-opening, payout, net - payout, net, -share, -owed])
    ytd = [0, payout + last_payout, net - payout - last_cleaning, net + last_net, -owed, -owed]
    for r, v in zip(m["summary"]["rows"], ytd, strict=True):
        r["ytd"] = v
    m["summary"]["rows"][4]["label"] = f"Riley's share, {share_pct}% of net"
    m["moves"]["cents"] = owed
    m["moves"]["sentence"] = (f"You owe Riley {usd(share)} for October, {share_pct}% of your {usd(net)} net, due on a "
                              "date not set yet.")
    rows = m["settlement"]["rows"]
    rows[1]["label"] = f"Riley's share of October, {share_pct}% of net"
    for r, c in zip(rows, [opening, share, 0, owed], strict=True):
        r["cents"] = c
    m["attention"] = [f"Open to Riley: {usd(owed)}, with $0.00 paid so far.",
                      f"Your 4 Vrbo stays ({usd(rnd.randint(150000, 200000))}) come from your own Vrbo payout report."]
    occ = occupancy(sums["nights"], len(units))
    glance(m, [(payout, last_payout), (net - payout, -last_cleaning), (net, last_net), (occ, None)])
    stats(m, sums["stays"], sums["nights"], occ, 18, 55, None)
    return m


def main():
    check = "--check" in sys.argv[1:]
    stale = []
    for name, build in (("sun-mountain", sun_mountain), ("palisade", palisade), ("columbus", columbus),
                        ("xenia", xenia)):
        model = build()
        if model == load(name):
            continue
        stale.append(name)
        if not check:
            (HERE / f"{name}.json").write_text(json.dumps(model, indent=2, ensure_ascii=False) + "\n")
    if check and stale:
        print(f"These fixtures do not hold the invented figures: {', '.join(stale)}. Run build_fixtures.py.")
        return 1
    print("wrote " + ", ".join(stale) + "; now run: pnpm exec biome format --write src/owner-statement/fixtures"
          if stale else "fixtures are current")
    return 0


if __name__ == "__main__":
    sys.exit(main())
