let transactionData = require('./transactions.json');

// transactionData = JSON.parse(transactionData);

// console.log(transactionData);
// let firstEntry = transactionData[0];
// console.log(firstEntry);
// console.log(
//   'Date Shipped: ' +
//     firstEntry['Date Shipped'] +
//     ', SKU: ' +
//     firstEntry['Listing ID'] +
//     ', Quantity: ' +
//     firstEntry['Quantity'] +
//     ', Variations: ' +
//     firstEntry['Variations']
// );

let matte = [];
let peelAndStick = [];

for (var i = 0; i < transactionData.length; i++) {
  var individualTransaction = transactionData[i];

  if (individualTransaction['Date Shipped']) {
    continue;
  }

  if (individualTransaction['Variations'] === 'Material:Peel &amp; Stick') {
    peelAndStick.push({
      sku: individualTransaction['SKU '],
      quantity: individualTransaction['Quantity'],
    });
  } else {
    matte.push({
      sku: individualTransaction['SKU '],
      quantity: individualTransaction['Quantity'],
    });
  }
}

console.log(matte);
console.log(peelAndStick);

for (let i = 0; i < matte.length; i++) {
  console.log('counting ' + matte[i].sku);
  for (var i = 0; i < matte.quantity; i++) {
    console.log(matte[i].quantity);
  }
}
