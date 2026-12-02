"""Emit idempotent SQL for the sourced Bengaluru records bundled with Merailaka."""
import csv
import json
import re
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.parse import urlparse

DATA = Path(__file__).resolve().parents[1] / "data"
SOURCE = "https://github.com/LionStone-1/merailaka/blob/8c9a98eb00abcce8faaf14cbf69e24c6e6e0ceda/data/"


def sql_literal(value):
    if value is None:
        return "NULL"
    if isinstance(value, (int, Decimal)):
        return str(value)
    return "'" + str(value).replace("'", "''") + "'"


def elected_reps():
    records = json.loads((DATA / "bengaluru_mla_criminal_assets.json").read_text(encoding="utf-8-sig"))
    seats = set()
    for record in records:
        profile = record.get("profile_url")
        if not profile or urlparse(profile).hostname != "myneta.info":
            continue
        seat = record["constituency"]
        if seat in seats:
            raise ValueError(f"Two sourced affidavit records for {seat}")
        seats.add(seat)
        liabilities = record.get("liabilities_inr")
        yield (
            "bengaluru", "MLA", seat, record["canonical_name"], record["party"], profile,
            "Election Commission affidavit via MyNeta", record["criminal_cases"],
            record["total_assets_cr"], Decimal(liabilities) / 10_000_000 if liabilities is not None else None,
            record["age"], record["education"], record["profession"], str(record["candidate_id"]),
        )


def budget_lines():
    for year in ("2019-20", "2020-21"):
        name = f"bbmp_budget_{year.replace('-', '_')}.csv"
        with (DATA / name).open(encoding="cp1252", newline="") as file:
            for line in csv.DictReader(file):
                # Aggregate and uncoded rows cannot be safely summed with line items.
                code = line["P/R Code"].strip()
                if not re.fullmatch(r"[PR]\d+", code):
                    continue
                try:
                    amount = Decimal(line[f"{year} Total"].replace(",", "").strip())
                except InvalidOperation:
                    continue
                if not amount.is_finite():
                    continue
                yield (
                    "bengaluru", year, "Payments" if code.startswith("P") else "Receipts",
                    line["Department"].strip(), line["Head"].strip(), line["Sub-Head"].strip(),
                    line["Work description"].strip(), amount, "estimate", f"{SOURCE}{name}#{code}",
                )


def values(rows):
    return ",\n".join("(" + ", ".join(map(sql_literal, row)) + ")" for row in rows)


if __name__ == "__main__":
    print("DO $kaun_bundled$ BEGIN")
    print("""INSERT INTO public.elected_reps (
  city_id, role, constituency, name, party, profile_url, data_source, criminal_cases,
  total_assets_cr, liabilities_cr, age, education, profession, myneta_id
) VALUES""")
    print(values(elected_reps()))
    print("ON CONFLICT (city_id, role, constituency) DO NOTHING;")
    print("""WITH incoming (
  city_id, financial_year, payment_receipt, department, head, sub_head,
  work_description, amount_lakh, budget_type, source
) AS (VALUES""")
    print(values(dict.fromkeys(budget_lines())))
    print(r""")
INSERT INTO public.city_budget (
  city_id, financial_year, payment_receipt, department, head, sub_head,
  work_description, amount_lakh, budget_type, source
)
SELECT incoming.*
FROM incoming
WHERE NOT EXISTS (
  SELECT 1 FROM public.city_budget AS existing
  WHERE (existing.city_id, existing.financial_year, existing.payment_receipt, existing.department,
         existing.head, existing.sub_head, existing.work_description, existing.amount_lakh,
         existing.budget_type, existing.source)
      IS NOT DISTINCT FROM
        (incoming.city_id, incoming.financial_year, incoming.payment_receipt, incoming.department,
         incoming.head, incoming.sub_head, incoming.work_description, incoming.amount_lakh,
         incoming.budget_type, incoming.source)
);
END $kaun_bundled$;""")
