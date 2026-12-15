let fruits = ['apple', 'banana', 'mango'];

console.log(fruits[0]);
console.log(fruits[1]);
console.log(fruits[2]);
console.log(fruits.length);

for (let i = 0; i < fruits.length; i++) {
  console.log(fruits[i]);
}


let phone = {
  brand: "Iphone",
  price: 899,
  color: "black"
};
phone.price = phone.price + 100;
console.log("My phone is an " + phone.brand)
console.log(phone.price + " is the new price!")

let counter = 0;
function clicked() {
  if (counter <= 100) {
    document.getElementById("msg").innerHTML = ++counter;
  }
  else {
    document.getElementById("msg").innerHTML = "You reached your limit!"
  }

}

let a = ['milk', 'eggs', 'bread'];
a.splice(1, 1);
console.log(a);


