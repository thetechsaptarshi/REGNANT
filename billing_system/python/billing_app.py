import argparse
import json
import os
import sys
from datetime import datetime
from pathlib import Path

from PyQt5.QtWidgets import (
    QApplication,
    QFormLayout,
    QHBoxLayout,
    QLabel,
    QLineEdit,
    QMessageBox,
    QSpinBox,
    QDoubleSpinBox,
    QPushButton,
    QTextEdit,
    QVBoxLayout,
    QWidget,
)

BASE_DIR = Path(__file__).resolve().parents[1]
DATA_FILE = BASE_DIR / "data" / "orders.json"


class BillingWindow(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Regnant Motors Billing Portal")
        self.resize(480, 520)

        self.name_input = QLineEdit()
        self.email_input = QLineEdit()
        self.phone_input = QLineEdit()
        self.address_input = QTextEdit()
        self.product_input = QLineEdit()
        self.quantity_input = QSpinBox()
        self.quantity_input.setRange(1, 20)
        self.price_input = QDoubleSpinBox()
        self.price_input.setRange(0, 100000)
        self.price_input.setDecimals(2)
        self.price_input.setSingleStep(10)

        layout = QVBoxLayout(self)
        layout.addWidget(QLabel("Customer Billing Form"))

        form = QFormLayout()
        form.addRow("Customer Name", self.name_input)
        form.addRow("Email", self.email_input)
        form.addRow("Phone", self.phone_input)
        form.addRow("Address", self.address_input)
        form.addRow("Product", self.product_input)
        form.addRow("Quantity", self.quantity_input)
        form.addRow("Unit Price", self.price_input)
        layout.addLayout(form)

        buttons = QHBoxLayout()
        save_button = QPushButton("Save Order")
        save_button.clicked.connect(self.save_order)
        buttons.addWidget(save_button)

        clear_button = QPushButton("Clear")
        clear_button.clicked.connect(self.clear_form)
        buttons.addWidget(clear_button)
        layout.addLayout(buttons)

    def save_order(self):
        customer_name = self.name_input.text().strip()
        email = self.email_input.text().strip()
        phone = self.phone_input.text().strip()
        address = self.address_input.toPlainText().strip()
        product = self.product_input.text().strip()
        quantity = self.quantity_input.value()
        price = self.price_input.value()

        if not all([customer_name, email, product]):
            QMessageBox.warning(self, "Missing details", "Name, email, and product are required.")
            return

        order = {
            "orderNumber": f"ORD-{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "customerName": customer_name,
            "email": email,
            "phone": phone,
            "address": address,
            "channel": "ONLINE_PORTAL",
            "items": [{"name": product, "quantity": quantity, "price": round(price, 2)}],
            "timestamp": datetime.now().isoformat(timespec="seconds"),
        }

        DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
        existing = []
        if DATA_FILE.exists():
            with DATA_FILE.open("r", encoding="utf-8") as handle:
                existing = json.load(handle)

        existing.append(order)
        with DATA_FILE.open("w", encoding="utf-8") as handle:
            json.dump(existing, handle, indent=2)

        self.persist_to_oracle(order)
        QMessageBox.information(self, "Order Saved", f"Order {order['orderNumber']} has been saved.")
        self.clear_form()

    def clear_form(self):
        self.name_input.clear()
        self.email_input.clear()
        self.phone_input.clear()
        self.address_input.clear()
        self.product_input.clear()
        self.quantity_input.setValue(1)
        self.price_input.setValue(0)

    def persist_to_oracle(self, order):
        try:
            import cx_Oracle
        except ImportError:
            return

        dsn = os.getenv("ORACLE_DSN")
        user = os.getenv("ORACLE_USER")
        password = os.getenv("ORACLE_PASSWORD")
        if not all([dsn, user, password]):
            return

        connection = cx_Oracle.connect(user=user, password=password, dsn=dsn)
        cursor = connection.cursor()
        cursor.execute(
            """
            INSERT INTO customers (full_name, email, phone, address)
            VALUES (:full_name, :email, :phone, :address)
            """,
            {
                "full_name": order["customerName"],
                "email": order["email"],
                "phone": order["phone"],
                "address": order["address"],
            },
        )
        connection.commit()
        cursor.close()
        connection.close()


def run_demo():
    sample_order = {
        "orderNumber": "ORD-DEMO-001",
        "customerName": "Jordan Lee",
        "email": "jordan@example.com",
        "phone": "555-2002",
        "address": "200 Main Street",
        "channel": "ONLINE_PORTAL",
        "items": [{"name": "Performance Upgrade", "quantity": 1, "price": 180.0}],
        "timestamp": datetime.now().isoformat(timespec="seconds"),
    }
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    existing = []
    if DATA_FILE.exists():
        with DATA_FILE.open("r", encoding="utf-8") as handle:
            existing = json.load(handle)
    existing.append(sample_order)
    with DATA_FILE.open("w", encoding="utf-8") as handle:
        json.dump(existing, handle, indent=2)
    print(f"Demo order saved to {DATA_FILE}")


def main():
    parser = argparse.ArgumentParser(description="Regnant Motors billing portal")
    parser.add_argument("--demo", action="store_true", help="Save a demo order and exit")
    args = parser.parse_args()

    if args.demo:
        run_demo()
        return

    app = QApplication(sys.argv)
    window = BillingWindow()
    window.show()
    sys.exit(app.exec_())


if __name__ == "__main__":
    main()
