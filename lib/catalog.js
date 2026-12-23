const chart=(c,w)=>({XS:{chest:c-8,waist:w-8},S:{chest:c-4,waist:w-4},M:{chest:c,waist:w},L:{chest:c+5,waist:w+5},XL:{chest:c+10,waist:w+10}});
const GARMENTS=[
 {id:'denim-jacket',title:'Cropped denim jacket',category:'Outerwear',price:59,color:'#3b5bdb',emoji:'🧥',sizes:chart(102,84),tags:['casual','layering'],occasion:'Weekend'},
 {id:'linen-dress',title:'Linen summer dress',category:'Dresses',price:74,color:'#e8590c',emoji:'👗',sizes:chart(96,78),tags:['summer','breezy'],occasion:'Day out'},
 {id:'oxford-shirt',title:'Oxford button-down shirt',category:'Shirts',price:45,color:'#1971c2',emoji:'👔',sizes:chart(104,88),tags:['work','classic'],occasion:'Office'},
 {id:'knit-sweater',title:'Chunky knit sweater',category:'Knitwear',price:68,color:'#862e9c',emoji:'🧶',sizes:chart(108,92),tags:['cozy','winter'],occasion:'Evening'},
 {id:'wide-trousers',title:'Wide-leg tailored trousers',category:'Bottoms',price:52,color:'#2b8a3e',emoji:'👖',tags:['tailored'],occasion:'Office',sizes:chart(100,82)},
 {id:'graphic-tee',title:'Graphic print tee',category:'T-shirts',price:29,color:'#f08c00',emoji:'👕',sizes:chart(100,84),tags:['street','casual'],occasion:'Everyday'},
];
module.exports={GARMENTS};
