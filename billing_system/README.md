# Regnant Motors Billing Prototype

This folder contains a small prototype for online order capture and billing.

## Components
- Oracle SQL schema: [oracle_schema.sql](oracle_schema.sql)
- JSON order storage: [data/orders.json](data/orders.json)
- Python PyQt5 billing portal: [python/billing_app.py](python/billing_app.py)
- Java billing processor: [java/BillingProcessor.java](java/BillingProcessor.java)

## Run
1. Python GUI:
   - `python billing_system/python/billing_app.py`
   - or `python billing_system/python/billing_app.py --demo`
2. Java processor:
   - `javac billing_system/java/BillingProcessor.java`
   - `java -cp billing_system/java BillingProcessor`

## Oracle setup
Use Oracle SQL to create the tables from [oracle_schema.sql](oracle_schema.sql) and insert sample records from [oracle_insert_examples.sql](oracle_insert_examples.sql).

If you want the Python app to write directly to Oracle, set these environment variables before running it:
- `ORACLE_DSN`
- `ORACLE_USER`
- `ORACLE_PASSWORD`
