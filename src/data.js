export const DS = {
  customers: [
    { id:"C001", name:"Acme Corp",       region:"US-East",  credit_limit:500000 },
    { id:"C002", name:"GlobalTech Ltd",  region:"EU-West",  credit_limit:750000 },
    { id:"C003", name:"Pacific Traders", region:"APAC",     credit_limit:300000 },
    { id:"C004", name:"NordEx GmbH",     region:"EU-North", credit_limit:450000 },
    { id:"C005", name:"SunRise LLC",     region:"US-West",  credit_limit:200000 },
  ],
  materials: [
    { id:"MAT001", name:"Industrial Pump",  category:"Machinery",   unit_price:12000 },
    { id:"MAT002", name:"Control Valve",    category:"Components",  unit_price:3500  },
    { id:"MAT003", name:"Heat Exchanger",   category:"Machinery",   unit_price:18000 },
    { id:"MAT004", name:"Pressure Sensor",  category:"Instruments", unit_price:850   },
    { id:"MAT005", name:"Flow Meter",       category:"Instruments", unit_price:1200  },
    { id:"MAT006", name:"Safety Valve",     category:"Components",  unit_price:2200  },
  ],
  plants: [
    { id:"PL01", name:"Frankfurt Plant", location:"Frankfurt, DE", capacity:500 },
    { id:"PL02", name:"Houston Plant",   location:"Houston, TX",   capacity:800 },
  ],
  sales_orders: [
    { id:"SO-1001", customer_id:"C001", date:"2024-01-10", status:"Complete", total:47500, currency:"USD" },
    { id:"SO-1002", customer_id:"C002", date:"2024-01-15", status:"Complete", total:72000, currency:"EUR" },
    { id:"SO-1003", customer_id:"C003", date:"2024-01-20", status:"Partial",  total:20100, currency:"USD" },
    { id:"SO-1004", customer_id:"C004", date:"2024-02-01", status:"Open",     total:54000, currency:"EUR" },
    { id:"SO-1005", customer_id:"C001", date:"2024-02-05", status:"Complete", total:36000, currency:"USD" },
    { id:"SO-1006", customer_id:"C005", date:"2024-02-10", status:"Complete", total:19000, currency:"USD" },
    { id:"SO-1007", customer_id:"C002", date:"2024-02-20", status:"Anomaly",  total:45000, currency:"EUR" },
    { id:"SO-1008", customer_id:"C003", date:"2024-03-01", status:"Open",     total:12750, currency:"USD" },
  ],
  so_items: [
    { id:"SOI-1001-1", so_id:"SO-1001", mat_id:"MAT001", qty:2, unit_price:12000 },
    { id:"SOI-1001-2", so_id:"SO-1001", mat_id:"MAT004", qty:5, unit_price:850   },
    { id:"SOI-1002-1", so_id:"SO-1002", mat_id:"MAT003", qty:4, unit_price:18000 },
    { id:"SOI-1003-1", so_id:"SO-1003", mat_id:"MAT002", qty:3, unit_price:3500  },
    { id:"SOI-1003-2", so_id:"SO-1003", mat_id:"MAT005", qty:5, unit_price:1200  },
    { id:"SOI-1004-1", so_id:"SO-1004", mat_id:"MAT001", qty:3, unit_price:12000 },
    { id:"SOI-1004-2", so_id:"SO-1004", mat_id:"MAT006", qty:4, unit_price:2200  },
    { id:"SOI-1005-1", so_id:"SO-1005", mat_id:"MAT002", qty:6, unit_price:3500  },
    { id:"SOI-1005-2", so_id:"SO-1005", mat_id:"MAT004", qty:10,unit_price:850   },
    { id:"SOI-1006-1", so_id:"SO-1006", mat_id:"MAT005", qty:8, unit_price:1200  },
    { id:"SOI-1006-2", so_id:"SO-1006", mat_id:"MAT006", qty:2, unit_price:2200  },
    { id:"SOI-1007-1", so_id:"SO-1007", mat_id:"MAT003", qty:2, unit_price:18000 },
    { id:"SOI-1007-2", so_id:"SO-1007", mat_id:"MAT001", qty:1, unit_price:12000 },
    { id:"SOI-1008-1", so_id:"SO-1008", mat_id:"MAT004", qty:15,unit_price:850   },
  ],
  deliveries: [
    { id:"DEL-2001", so_id:"SO-1001", plant_id:"PL02", date:"2024-01-18", status:"Delivered",  qty:7  },
    { id:"DEL-2002", so_id:"SO-1002", plant_id:"PL01", date:"2024-01-22", status:"Delivered",  qty:4  },
    { id:"DEL-2003", so_id:"SO-1003", plant_id:"PL01", date:"2024-01-28", status:"Delivered",  qty:8  },
    { id:"DEL-2004", so_id:"SO-1005", plant_id:"PL02", date:"2024-02-12", status:"Delivered",  qty:16 },
    { id:"DEL-2005", so_id:"SO-1006", plant_id:"PL02", date:"2024-02-18", status:"Delivered",  qty:10 },
    { id:"DEL-2006", so_id:"SO-1008", plant_id:"PL01", date:"2024-03-10", status:"In Transit", qty:15 },
  ],
  billing_docs: [
    { id:"BILL-3001", so_id:"SO-1001", del_id:"DEL-2001", date:"2024-01-25", amount:47500, status:"Cleared" },
    { id:"BILL-3002", so_id:"SO-1003", del_id:"DEL-2003", date:"2024-02-05", amount:20100, status:"Open"    },
    { id:"BILL-3003", so_id:"SO-1005", del_id:"DEL-2004", date:"2024-02-20", amount:36000, status:"Cleared" },
    { id:"BILL-3004", so_id:"SO-1006", del_id:"DEL-2005", date:"2024-02-28", amount:19000, status:"Cleared" },
    { id:"BILL-3005", so_id:"SO-1007", del_id:null,       date:"2024-03-01", amount:45000, status:"Open"    },
    { id:"BILL-3006", so_id:"SO-1002", del_id:"DEL-2002", date:"2024-01-30", amount:72000, status:"Partial" },
  ],
  journal_entries: [
    { id:"JE-4001", bill_id:"BILL-3001", date:"2024-01-26", type:"Revenue Recognition", amount:47500 },
    { id:"JE-4002", bill_id:"BILL-3003", date:"2024-02-21", type:"Revenue Recognition", amount:36000 },
    { id:"JE-4003", bill_id:"BILL-3004", date:"2024-03-01", type:"Revenue Recognition", amount:19000 },
    { id:"JE-4004", bill_id:"BILL-3006", date:"2024-02-01", type:"Revenue Recognition", amount:72000 },
    { id:"JE-4005", bill_id:"BILL-3005", date:"2024-03-02", type:"Revenue Recognition", amount:45000 },
  ],
  payments: [
    { id:"PAY-5001", bill_id:"BILL-3001", je_id:"JE-4001", date:"2024-02-10", amount:47500, method:"Wire Transfer" },
    { id:"PAY-5002", bill_id:"BILL-3003", je_id:"JE-4002", date:"2024-03-05", amount:36000, method:"ACH"           },
    { id:"PAY-5003", bill_id:"BILL-3004", je_id:"JE-4003", date:"2024-03-10", amount:19000, method:"Check"         },
    { id:"PAY-5004", bill_id:"BILL-3006", je_id:"JE-4004", date:"2024-02-25", amount:60000, method:"Wire Transfer" },
  ],
};

export const COLORS = {
  customer:"#4F81BD", material:"#95A5A6", plant:"#5B9BD5",
  sales_order:"#27AE60", delivery:"#E67E22",
  billing:"#8E44AD", journal:"#E74C3C", payment:"#16A085",
};
export const SIZES = { customer:13, material:8, plant:11, sales_order:11, delivery:10, billing:10, journal:9, payment:9 };
export const LABELS = {
  customer:"Customer", material:"Material", plant:"Plant",
  sales_order:"Sales Order", delivery:"Delivery",
  billing:"Billing Doc", journal:"Journal Entry", payment:"Payment",
};

export function buildGraph() {
  const nodes = [], links = [], seen = new Set();
  const addN = (o, t, lbl) => { if (!seen.has(o.id)) { nodes.push({...o,type:t,label:lbl}); seen.add(o.id); } };
  DS.customers.forEach(c => addN(c,"customer",c.name));
  DS.materials.forEach(m => addN(m,"material",m.name));
  DS.plants.forEach(p => addN(p,"plant",p.name));
  DS.sales_orders.forEach(s => addN(s,"sales_order",s.id));
  DS.deliveries.forEach(d => addN(d,"delivery",d.id));
  DS.billing_docs.forEach(b => addN(b,"billing",b.id));
  DS.journal_entries.forEach(j => addN(j,"journal",j.id));
  DS.payments.forEach(p => addN(p,"payment",p.id));
  const addL = (s,t,r) => links.push({source:s,target:t,rel:r});
  DS.sales_orders.forEach(so => addL(so.customer_id, so.id, "placed"));
  const pairs = new Set();
  DS.so_items.forEach(i => { const k=`${i.so_id}|${i.mat_id}`; if(!pairs.has(k)){pairs.add(k);addL(i.so_id,i.mat_id,"contains");}});
  DS.deliveries.forEach(d => { addL(d.so_id,d.id,"fulfilled_by"); addL(d.id,d.plant_id,"ships_from"); });
  DS.billing_docs.forEach(b => { addL(b.so_id,b.id,"billed_as"); if(b.del_id) addL(b.del_id,b.id,"ref_del"); });
  DS.journal_entries.forEach(j => addL(j.bill_id,j.id,"posts_to"));
  DS.payments.forEach(p => addL(p.bill_id,p.id,"cleared_by"));
  return { nodes, links };
}