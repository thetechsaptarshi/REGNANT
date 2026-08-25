(function (global) {
  const productCatalog = [
    { sku: 'REG-WAX', productName: 'Signature Shine Wax', basePrice: 50, hsnSacCode: '9987', gstRate: 9, sgstRate: 9, countryCode: 'IN' },
    { sku: 'REG-SEDAN', productName: 'Luxury Sedan Package', basePrice: 780, hsnSacCode: '9973', gstRate: 9, sgstRate: 9, countryCode: 'IN' }
  ];

  const regionalTaxRates = {
    IN: { cgstRate: 9, sgstRate: 9, taxType: 'GST' },
    US: { salesTaxRate: 8.25, taxType: 'Sales Tax' },
    JP: { vatRate: 10, taxType: 'Consumption Tax' }
  };

  function calculateSecurePricing(cartItems, countryCode, giftWrapFlag) {
    const requestedCountry = String(countryCode || 'IN').toUpperCase();
    const normalizedCountry = Object.hasOwn(regionalTaxRates, requestedCountry) ? requestedCountry : 'IN';
    const baseTotal = cartItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0);
    const taxProfile = regionalTaxRates[normalizedCountry] || regionalTaxRates.IN;
    let cgst = 0;
    let sgst = 0;
    let stateTax = 0;

    if (taxProfile.cgstRate && taxProfile.sgstRate) {
      cgst = baseTotal * (taxProfile.cgstRate / 100);
      sgst = baseTotal * (taxProfile.sgstRate / 100);
    } else if (taxProfile.salesTaxRate) {
      stateTax = baseTotal * (taxProfile.salesTaxRate / 100);
    } else if (taxProfile.vatRate) {
      stateTax = baseTotal * (taxProfile.vatRate / 100);
    }

    const giftWrapFee = giftWrapFlag ? cartItems.reduce((sum, item) => sum + 50, 0) : 0;
    const finalTotal = baseTotal + cgst + sgst + stateTax + giftWrapFee;

    return {
      baseTotal,
      cgst,
      sgst,
      stateTax,
      giftWrapFee,
      finalTotal,
      taxType: taxProfile.taxType || 'GST',
      productCatalog,
      oracleTaxQuery: 'SELECT rate_percentage FROM regional_tax_rates WHERE country_code = :countryCode',
      oracleTaxParameters: { countryCode: normalizedCountry }
    };
  }

  global.calculateSecurePricing = calculateSecurePricing;
})(window);
