const prodform = document.getElementById('prodform')
const imagecontrol = document.getElementById('image')
const prodnamecontrol = document.getElementById('prodname')
const prodpricecontrol = document.getElementById('prodprice')
const prodquantitycontrol = document.getElementById('prodquantity')
const proddescriptioncontrol = document.getElementById('proddescription')
const addprodbtn = document.getElementById('addprodbtn')
const updateprodbtn = document.getElementById('updateprodbtn')
const prodcontainer = document.getElementById('prodcontainer')
const spinner = document.getElementById('spinner')

let prodarr = []


let base_url = 'https://product-promise-gen-default-rtdb.asia-southeast1.firebasedatabase.app'

let prod_url=`${base_url}/products.json`


function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon : icon,
        timer : 3000
    })
}

function makeapicall(methodName,api_call,body = null){
    spinner.classList.remove('d-none')
    return new Promise((resolve,reject)=>{
        let xhr = new XMLHttpRequest()
        xhr.open(methodName,api_call)
        xhr.send(body ? JSON.stringify(body) : null)
        xhr.onload = function(){
            if(xhr.status >= 200 && xhr.status <= 299){
                resolve(JSON.parse(xhr.response))
                
            }else{
                reject(xhr)
            }
        }
        xhr.onerror = function(){
            snackbar(err)
        }
    })
}
function fetchproddetails() {
    prodarr = [];
    makeapicall("GET", prod_url)
    .then(res=>{
        for(let key in res){
            res[key].id = key;
            prodarr.unshift(res[key]);
        }
        createprodcard(prodarr);
    })
    .catch(err=>{
        snackbar(err,"error");
    })
    .finally(()=>{
        spinner.classList.add("d-none");
    })

}
fetchproddetails()

function createprodcard(arr){
    let result = ''
    arr.forEach(prod=>{
    
        result += `
       <div class="col-md-3 mb-3 " id="${prod.id}">
                <div class="card h-100">
                    <div class="card-header">
                       <img src="${prod.image}" class="card-img-top" alt="Product"
style="height:250px; object-fit:cover;">
                    </div>
                    <div class="card-body">
                         
                        <h5 class="name">${prod.prodname}</h5>
                        <p class="price">${prod.prodprice}</p>
                        <p class="quantity">${prod.prodquantity}</p>
                        <p class="description">${prod.proddescription}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between align-items-center">
                        <button  onclick="onedit('${prod.id}')"  class="btn btn-sm btn-secondary">Edit</button>
                        <button  onclick="onremove('${prod.id}')" class="btn btn-danger">Remove</button>
                    </div>
                </div>
            </div>
        `
    })
    prodcontainer.innerHTML=result
}



function onsubmit(eve){
    eve.preventDefault()
    let new_obj = {
        prodname:prodnamecontrol.value,
        image:imagecontrol.value,
        prodprice:prodpricecontrol.value,
        prodquantity:prodquantitycontrol.value,
        proddescription:proddescriptioncontrol.value
    }
    makeapicall('POST',prod_url,new_obj)
    .then(res=>{
        new_obj.id=res.name
        prodarr.push(new_obj)
        createsingleprodcard(new_obj)
        prodform.reset()
        snackbar('New product card is added successfully','success')
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}




function createsingleprodcard(obj){
    let col = document.createElement('div')
    col.id=obj.id
    col.className=('col-md-3 mb-3')
    col.innerHTML=` <div class="card h-100">
                    <div class="card-header">
                       <img src="${obj.image}" class="card-img-top" alt="Product"
style="height:250px; object-fit:cover;">
                    </div>
                    <div class="card-body">
                         
                        <h5 class="name">${obj.prodname}</h5>
                        <p class="price">${obj.prodprice}</p>
                        <p class="quantity">${obj.prodquantity}</p>
                        <p class="description">${obj.proddescription}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between align-items-center">
                        <button  onclick="onedit('${obj.id}')"  class="btn btn-sm btn-secondary">Edit</button>
                        <button  onclick="onremove('${obj.id}')" class="btn btn-danger">Remove</button>
                    </div>
                </div>
    `
    prodcontainer.prepend(col)
}

function onedit(id){
    let edit_id = id
    localStorage.setItem('edit_id',edit_id)
    let edit_url = `${base_url}/products/${edit_id}.json`
    makeapicall('GET',edit_url)
    .then(res=>{
        imagecontrol.value = res.image
        prodnamecontrol.value = res.prodname
        prodpricecontrol.value = res.prodprice
        prodquantitycontrol.value = res.prodquantity
        proddescriptioncontrol.value = res.proddescription

        addprodbtn.classList.add('d-none')
        updateprodbtn.classList.remove('d-none')
        
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })

}

function onupdate(){
    let update_id = localStorage.getItem('edit_id')
    let update_card={
        prodname:prodnamecontrol.value,
        image:imagecontrol.value,
        prodprice:prodpricecontrol.value,
        prodquantity:prodquantitycontrol.value,
        proddescription:proddescriptioncontrol.value,
        id:update_id
    }
    let update_url = `${base_url}/products/${update_id}.json`
    makeapicall('PATCH',update_url,update_card)
    .then(res=>{
        let card = document.getElementById(update_card.id)
        card.querySelector('.card-header img').src = update_card.image
        card.querySelector('.card-body h5').innerHTML = update_card.prodname
        card.querySelector('.price').innerHTML = update_card.prodprice
        card.querySelector('.quantity').innerHTML = update_card.prodquantity
        card.querySelector('.description').innerHTML = update_card.proddescription

        prodform.reset()
        snackbar(`The card with ${update_id} is updated successfully`,'success')

        addprodbtn.classList.remove('d-none')
        updateprodbtn.classList.add('d-none')
        
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}

function onremove(id){
    let remove_id = id
    let remove_url = `${base_url}/products/${remove_id}.json`
    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result)=>{
    if(result.isConfirmed){
    makeapicall('DELETE',remove_url)
    .then(res=>{
        let card = document.getElementById(remove_id)
        card.remove()
         snackbar(`The card with ${remove_id} is Delete Successfully`,'success')
    })
    .catch(err=>{
       snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
    }
})  
}
prodform.addEventListener('submit',onsubmit)
updateprodbtn.addEventListener('click',onupdate)
