import Product from '../product.js';

// Current recipe configuration, published through ProcessType by the deployment tooling.
export const constructionRecipes = {
  WAREHOUSE: {
    time: 864000,
    inputs: {
      [Product.IDS.CEMENT]: 200000,
      [Product.IDS.STEEL_BEAM]: 175000,
      [Product.IDS.STEEL_SHEET]: 100000
    }
  },
  EXTRACTOR: {
    time: 1347840,
    inputs: {
      [Product.IDS.CEMENT]: 162500,
      [Product.IDS.STEEL_BEAM]: 195000,
      [Product.IDS.POLYACRYLONITRILE_FABRIC]: 1950,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 1,
      [Product.IDS.POWER_MODULE]: 4
    }
  },
  REFINERY: {
    time: 2488320,
    inputs: {
      [Product.IDS.CEMENT]: 360000,
      [Product.IDS.STEEL_BEAM]: 180000,
      [Product.IDS.STEEL_SHEET]: 120000,
      [Product.IDS.PLATINUM]: 1,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 7,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 1,
      [Product.IDS.AVIONICS_MODULE]: 1,
      [Product.IDS.POWER_MODULE]: 10,
      [Product.IDS.THERMAL_MODULE]: 2
    }
  },
  BIOREACTOR: {
    time: 2073600,
    inputs: {
      [Product.IDS.DEIONIZED_WATER]: 840000,
      [Product.IDS.FUSED_QUARTZ]: 180000,
      [Product.IDS.CEMENT]: 300000,
      [Product.IDS.SOIL]: 180000,
      [Product.IDS.STEEL_BEAM]: 60000,
      [Product.IDS.STEEL_SHEET]: 180000,
      [Product.IDS.POLYPROPYLENE]: 15000,
      [Product.IDS.PURE_NITROGEN]: 75000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 10,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 7,
      [Product.IDS.AVIONICS_MODULE]: 2,
      [Product.IDS.POWER_MODULE]: 5
    }
  },
  FACTORY: {
    time: 2592000,
    inputs: {
      [Product.IDS.CEMENT]: 450000,
      [Product.IDS.STEEL_BEAM]: 550000,
      [Product.IDS.STEEL_SHEET]: 350000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 2,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 20,
      [Product.IDS.AVIONICS_MODULE]: 4,
      [Product.IDS.POWER_MODULE]: 10,
      [Product.IDS.THERMAL_MODULE]: 3
    }
  },
  SHIPYARD: {
    time: 4665600,
    inputs: {
      [Product.IDS.CEMENT]: 750000,
      [Product.IDS.STEEL_BEAM]: 1000000,
      [Product.IDS.STEEL_SHEET]: 500000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 4,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 30,
      [Product.IDS.AVIONICS_MODULE]: 5,
      [Product.IDS.POWER_MODULE]: 12,
      [Product.IDS.THERMAL_MODULE]: 3
    }
  },
  SPACEPORT: {
    time: 1866240,
    inputs: {
      [Product.IDS.CEMENT]: 600000,
      [Product.IDS.STEEL_BEAM]: 320000,
      [Product.IDS.STEEL_SHEET]: 500000,
      [Product.IDS.STEEL_CABLE]: 40000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 10,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 36,
      [Product.IDS.AVIONICS_MODULE]: 8,
      [Product.IDS.POWER_MODULE]: 30,
      [Product.IDS.THERMAL_MODULE]: 12
    }
  },
  MARKETPLACE: {
    time: 2592000,
    inputs: {
      [Product.IDS.CEMENT]: 750000,
      [Product.IDS.STEEL_BEAM]: 625000,
      [Product.IDS.STEEL_SHEET]: 750000,
      [Product.IDS.STEEL_CABLE]: 125000,
      [Product.IDS.LARGE_THRUST_BEARING]: 3,
      [Product.IDS.HABITATION_MODULE]: 20,
      [Product.IDS.AVIONICS_MODULE]: 40,
      [Product.IDS.POWER_MODULE]: 15,
      [Product.IDS.THERMAL_MODULE]: 10
    }
  },
  HABITAT: {
    time: 3628800,
    inputs: {
      [Product.IDS.DEIONIZED_WATER]: 75000,
      [Product.IDS.CEMENT]: 1250000,
      [Product.IDS.SOIL]: 50000,
      [Product.IDS.STEEL_BEAM]: 1000000,
      [Product.IDS.STEEL_SHEET]: 1250000,
      [Product.IDS.STEEL_CABLE]: 250000,
      [Product.IDS.LARGE_THRUST_BEARING]: 3,
      [Product.IDS.HABITATION_MODULE]: 60,
      [Product.IDS.AVIONICS_MODULE]: 50,
      [Product.IDS.POWER_MODULE]: 60,
      [Product.IDS.THERMAL_MODULE]: 80
    }
  },
  TANK_FARM: {
    time: 1555200,
    inputs: {
      [Product.IDS.CEMENT]: 100000,
      [Product.IDS.STEEL_BEAM]: 25000,
      [Product.IDS.STEEL_SHEET]: 25000,
      [Product.IDS.STAINLESS_STEEL_SHEET]: 100000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 1
    }
  }
};

export const moduleRecipes = {
  WAREHOUSE_CAPACITY: {
    time: 864000,
    inputs: {
      [Product.IDS.CEMENT]: 200000,
      [Product.IDS.STEEL_BEAM]: 175000,
      [Product.IDS.STEEL_SHEET]: 100000
    }
  },
  EXTRACTOR_EFFICIENCY: {
    time: 725760,
    inputs: {
      [Product.IDS.CEMENT]: 87500,
      [Product.IDS.STEEL_BEAM]: 105000,
      [Product.IDS.POLYACRYLONITRILE_FABRIC]: 1050,
      [Product.IDS.POWER_MODULE]: 2
    }
  },
  EXTRACTOR_LINE: {
    time: 1244160,
    inputs: {
      [Product.IDS.CEMENT]: 300000,
      [Product.IDS.STEEL_BEAM]: 220000,
      [Product.IDS.STEEL_SHEET]: 60000,
      [Product.IDS.ALUMINA_CERAMIC]: 10000,
      [Product.IDS.BALL_BEARING]: 2000,
      [Product.IDS.STEEL_TRUSS]: 16,
      [Product.IDS.TUNGSTEN_POWDER]: 2000,
      [Product.IDS.BRUSHLESS_MOTOR]: 80,
      [Product.IDS.PUMP]: 24,
      [Product.IDS.COMPUTER]: 20,
      [Product.IDS.ROBOTIC_ARM]: 12,
      [Product.IDS.POWER_MODULE]: 8
    }
  },
  REFINERY_EFFICIENCY: {
    time: 1658880,
    inputs: {
      [Product.IDS.CEMENT]: 240000,
      [Product.IDS.STEEL_BEAM]: 120000,
      [Product.IDS.STEEL_SHEET]: 80000,
      [Product.IDS.PLATINUM]: 1,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 5,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 1,
      [Product.IDS.AVIONICS_MODULE]: 1,
      [Product.IDS.POWER_MODULE]: 6,
      [Product.IDS.THERMAL_MODULE]: 2
    }
  },
  REFINERY_LINE: {
    time: 2488320,
    inputs: {
      [Product.IDS.CEMENT]: 800000,
      [Product.IDS.STEEL_BEAM]: 320000,
      [Product.IDS.ALUMINA_CERAMIC]: 20000,
      [Product.IDS.BALL_VALVE]: 2500,
      [Product.IDS.LARGE_THRUST_BEARING]: 12,
      [Product.IDS.STEEL_TRUSS]: 24,
      [Product.IDS.PRESSURE_VESSEL]: 16,
      [Product.IDS.STAINLESS_STEEL_PIPE]: 80000,
      [Product.IDS.PUMP]: 160,
      [Product.IDS.COMPUTER]: 50,
      [Product.IDS.HEAT_EXCHANGER]: 48,
      [Product.IDS.POWER_MODULE]: 20
    }
  },
  REFINERY_CHANGEOVER: {
    time: 622080,
    inputs: {
      [Product.IDS.FIBER_OPTIC_CABLE]: 800,
      [Product.IDS.ALUMINA_CERAMIC]: 4000,
      [Product.IDS.BALL_VALVE]: 2000,
      [Product.IDS.PRESSURE_VESSEL]: 3,
      [Product.IDS.STAINLESS_STEEL_PIPE]: 12000,
      [Product.IDS.PUMP]: 80,
      [Product.IDS.COMPUTER]: 11,
      [Product.IDS.HEAT_EXCHANGER]: 16
    }
  },
  BIOREACTOR_EFFICIENCY: {
    time: 1382400,
    inputs: {
      [Product.IDS.DEIONIZED_WATER]: 560000,
      [Product.IDS.FUSED_QUARTZ]: 120000,
      [Product.IDS.CEMENT]: 200000,
      [Product.IDS.SOIL]: 120000,
      [Product.IDS.STEEL_BEAM]: 40000,
      [Product.IDS.STEEL_SHEET]: 120000,
      [Product.IDS.POLYPROPYLENE]: 10000,
      [Product.IDS.PURE_NITROGEN]: 50000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 6,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 5,
      [Product.IDS.AVIONICS_MODULE]: 1,
      [Product.IDS.POWER_MODULE]: 3
    }
  },
  BIOREACTOR_LINE: {
    time: 2073600,
    inputs: {
      [Product.IDS.DEIONIZED_WATER]: 1680000,
      [Product.IDS.FUSED_QUARTZ]: 300000,
      [Product.IDS.CEMENT]: 600000,
      [Product.IDS.SOIL]: 360000,
      [Product.IDS.STEEL_SHEET]: 540000,
      [Product.IDS.BOROSILICATE_GLASS]: 12000,
      [Product.IDS.PRESSURE_VESSEL]: 16,
      [Product.IDS.STAINLESS_STEEL_PIPE]: 30000,
      [Product.IDS.PURE_NITROGEN]: 150000,
      [Product.IDS.PUMP]: 120,
      [Product.IDS.HEAT_EXCHANGER]: 48,
      [Product.IDS.POWER_MODULE]: 12
    }
  },
  BIOREACTOR_CHANGEOVER: {
    time: 518400,
    inputs: {
      [Product.IDS.DEIONIZED_WATER]: 6000,
      [Product.IDS.FIBERGLASS]: 2000,
      [Product.IDS.BALL_VALVE]: 1000,
      [Product.IDS.BOROSILICATE_GLASS]: 2000,
      [Product.IDS.STAINLESS_STEEL_PIPE]: 8000,
      [Product.IDS.PUMP]: 60,
      [Product.IDS.COMPUTER]: 20,
      [Product.IDS.HEAT_EXCHANGER]: 24
    }
  },
  FACTORY_EFFICIENCY: {
    time: 2592000,
    inputs: {
      [Product.IDS.CEMENT]: 450000,
      [Product.IDS.STEEL_BEAM]: 550000,
      [Product.IDS.STEEL_SHEET]: 350000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 2,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 20,
      [Product.IDS.AVIONICS_MODULE]: 4,
      [Product.IDS.POWER_MODULE]: 10,
      [Product.IDS.THERMAL_MODULE]: 3
    }
  },
  FACTORY_LINE: {
    time: 3110400,
    inputs: {
      [Product.IDS.CEMENT]: 1080000,
      [Product.IDS.FIBER_OPTIC_CABLE]: 2000,
      [Product.IDS.STEEL_BEAM]: 1100000,
      [Product.IDS.STEEL_SHEET]: 700000,
      [Product.IDS.ALUMINA_CERAMIC]: 15000,
      [Product.IDS.STEEL_TRUSS]: 80,
      [Product.IDS.CCD]: 100,
      [Product.IDS.ND_YAG_LASER]: 200,
      [Product.IDS.BRUSHLESS_MOTOR]: 400,
      [Product.IDS.COMPUTER]: 100,
      [Product.IDS.ROBOTIC_ARM]: 120,
      [Product.IDS.POWER_MODULE]: 24
    }
  },
  FACTORY_CHANGEOVER: {
    time: 777600,
    inputs: {
      [Product.IDS.FIBER_OPTIC_CABLE]: 500,
      [Product.IDS.ALUMINIUM_BEAM]: 8000,
      [Product.IDS.BALL_BEARING]: 1500,
      [Product.IDS.STEEL_TRUSS]: 12,
      [Product.IDS.CCD]: 8,
      [Product.IDS.ND_YAG_LASER]: 20,
      [Product.IDS.BRUSHLESS_MOTOR]: 80,
      [Product.IDS.COMPUTER]: 12,
      [Product.IDS.ROBOTIC_ARM]: 12
    }
  },
  SHIPYARD_EFFICIENCY: {
    time: 4665600,
    inputs: {
      [Product.IDS.CEMENT]: 750000,
      [Product.IDS.STEEL_BEAM]: 1000000,
      [Product.IDS.STEEL_SHEET]: 500000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 4,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 30,
      [Product.IDS.AVIONICS_MODULE]: 5,
      [Product.IDS.POWER_MODULE]: 12,
      [Product.IDS.THERMAL_MODULE]: 3
    }
  },
  SHIPYARD_ASSEMBLY_LINE: {
    time: 5598720,
    inputs: {
      [Product.IDS.CEMENT]: 1800000,
      [Product.IDS.STEEL_BEAM]: 2050000,
      [Product.IDS.STEEL_SHEET]: 1000000,
      [Product.IDS.LARGE_THRUST_BEARING]: 12,
      [Product.IDS.STEEL_TRUSS]: 100,
      [Product.IDS.CCD]: 160,
      [Product.IDS.ND_YAG_LASER]: 400,
      [Product.IDS.BRUSHLESS_MOTOR]: 600,
      [Product.IDS.COMPUTER]: 160,
      [Product.IDS.ROBOTIC_ARM]: 180,
      [Product.IDS.POWER_MODULE]: 30,
      [Product.IDS.THERMAL_MODULE]: 8
    }
  },
  SHIPYARD_DRY_DOCK: {
    time: 5598720,
    inputs: {
      [Product.IDS.CEMENT]: 1800000,
      [Product.IDS.FIBER_OPTIC_CABLE]: 4000,
      [Product.IDS.STEEL_BEAM]: 2180000,
      [Product.IDS.STEEL_SHEET]: 1000000,
      [Product.IDS.STEEL_CABLE]: 200000,
      [Product.IDS.LARGE_THRUST_BEARING]: 24,
      [Product.IDS.STEEL_TRUSS]: 120,
      [Product.IDS.ALUMINIUM_TRUSS]: 60,
      [Product.IDS.CCD]: 80,
      [Product.IDS.RADIO_ANTENNA]: 12,
      [Product.IDS.POWER_MODULE]: 24,
      [Product.IDS.THERMAL_MODULE]: 12
    }
  },
  SHIPYARD_CHANGEOVER: {
    time: 2332800,
    inputs: {
      [Product.IDS.FIBER_OPTIC_CABLE]: 1000,
      [Product.IDS.STEEL_CABLE]: 8000,
      [Product.IDS.LARGE_THRUST_BEARING]: 4,
      [Product.IDS.STEEL_TRUSS]: 24,
      [Product.IDS.CCD]: 58,
      [Product.IDS.ND_YAG_LASER]: 40,
      [Product.IDS.BRUSHLESS_MOTOR]: 120,
      [Product.IDS.COMPUTER]: 60,
      [Product.IDS.ROBOTIC_ARM]: 24
    }
  },
  SPACEPORT_CAPACITY: {
    time: 1866240,
    inputs: {
      [Product.IDS.CEMENT]: 600000,
      [Product.IDS.STEEL_BEAM]: 320000,
      [Product.IDS.STEEL_SHEET]: 500000,
      [Product.IDS.STEEL_CABLE]: 40000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 10,
      [Product.IDS.SOLIDS_AUTOMATION_MODULE]: 36,
      [Product.IDS.AVIONICS_MODULE]: 8,
      [Product.IDS.POWER_MODULE]: 30,
      [Product.IDS.THERMAL_MODULE]: 12
    }
  },
  SPACEPORT_TRAFFIC_CONTROL: {
    time: 933120,
    inputs: {
      [Product.IDS.FIBER_OPTIC_CABLE]: 3000,
      [Product.IDS.ALUMINIUM_TRUSS]: 60,
      [Product.IDS.PHOTOVOLTAIC_PANEL]: 60,
      [Product.IDS.LIPO_BATTERY]: 120,
      [Product.IDS.CCD]: 20,
      [Product.IDS.RADIO_ANTENNA]: 24,
      [Product.IDS.COMPUTER]: 63
    }
  },
  MARKETPLACE_CAPACITY: {
    time: 2592000,
    inputs: {
      [Product.IDS.CEMENT]: 750000,
      [Product.IDS.STEEL_BEAM]: 625000,
      [Product.IDS.STEEL_SHEET]: 750000,
      [Product.IDS.STEEL_CABLE]: 125000,
      [Product.IDS.LARGE_THRUST_BEARING]: 1,
      [Product.IDS.HABITATION_MODULE]: 20,
      [Product.IDS.AVIONICS_MODULE]: 40,
      [Product.IDS.POWER_MODULE]: 15,
      [Product.IDS.THERMAL_MODULE]: 10
    }
  },
  HABITAT_CAPACITY: {
    time: 3628800,
    inputs: {
      [Product.IDS.DEIONIZED_WATER]: 75000,
      [Product.IDS.CEMENT]: 1250000,
      [Product.IDS.SOIL]: 50000,
      [Product.IDS.STEEL_BEAM]: 1000000,
      [Product.IDS.STEEL_SHEET]: 1250000,
      [Product.IDS.STEEL_CABLE]: 250000,
      [Product.IDS.LARGE_THRUST_BEARING]: 3,
      [Product.IDS.HABITATION_MODULE]: 60,
      [Product.IDS.AVIONICS_MODULE]: 50,
      [Product.IDS.POWER_MODULE]: 60,
      [Product.IDS.THERMAL_MODULE]: 80
    }
  },
  HABITAT_COMMUNAL_FACILITIES: {
    time: 1451520,
    inputs: {
      [Product.IDS.DEIONIZED_WATER]: 80000,
      [Product.IDS.FIBERGLASS]: 20000,
      [Product.IDS.SOIL]: 40000,
      [Product.IDS.POLYPROPYLENE]: 30000,
      [Product.IDS.BOROSILICATE_GLASS]: 12000,
      [Product.IDS.PRESSURE_VESSEL]: 93,
      [Product.IDS.PHOTOVOLTAIC_PANEL]: 40,
      [Product.IDS.PUMP]: 24,
      [Product.IDS.COMPUTER]: 20,
      [Product.IDS.HEAT_EXCHANGER]: 32
    }
  },
  TANK_FARM_CAPACITY: {
    time: 1555200,
    inputs: {
      [Product.IDS.CEMENT]: 100000,
      [Product.IDS.STEEL_BEAM]: 25000,
      [Product.IDS.STEEL_SHEET]: 25000,
      [Product.IDS.STAINLESS_STEEL_SHEET]: 100000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 1
    }
  }
};
