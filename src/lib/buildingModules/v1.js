// Version 1 is the calibrated 2026-11-26 design. Never reprice an installed recipe.
import Building from '../building.js';
import Product from '../product.js';

export const RECIPE_VERSION = 'modules-v1-calibrated-2026-11-26';

export const buildings = {
  [Building.IDS.WAREHOUSE]: {
    slots: 2,
    restorationCount: 1,
    restorationModule: 'WAREHOUSE_CAPACITY',
    rates: [[1, 1]],
    processorTypes: [],
    constructionTime: 864000,
    inputs: {
      [Product.IDS.CEMENT]: 200000,
      [Product.IDS.STEEL_BEAM]: 175000,
      [Product.IDS.STEEL_SHEET]: 100000
    }
  },
  [Building.IDS.EXTRACTOR]: {
    slots: 2,
    restorationCount: 1,
    restorationModule: 'EXTRACTOR_EFFICIENCY',
    rates: [[2, 3], [1, 1], [7, 6]],
    processorTypes: [],
    constructionTime: 1347840,
    inputs: {
      [Product.IDS.CEMENT]: 162500,
      [Product.IDS.STEEL_BEAM]: 195000,
      [Product.IDS.POLYACRYLONITRILE_FABRIC]: 1950,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 1,
      [Product.IDS.POWER_MODULE]: 4
    }
  },
  [Building.IDS.REFINERY]: {
    slots: 2,
    restorationCount: 1,
    restorationModule: 'REFINERY_EFFICIENCY',
    rates: [[2, 3], [1, 1], [7, 6]],
    processorTypes: [1],
    constructionTime: 2488320,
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
  [Building.IDS.BIOREACTOR]: {
    slots: 2,
    restorationCount: 1,
    restorationModule: 'BIOREACTOR_EFFICIENCY',
    rates: [[2, 3], [1, 1], [7, 6]],
    processorTypes: [3],
    constructionTime: 2073600,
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
  [Building.IDS.FACTORY]: {
    slots: 2,
    restorationCount: 1,
    restorationModule: 'FACTORY_EFFICIENCY',
    rates: [[1, 2], [1, 1], [5, 4]],
    processorTypes: [2],
    constructionTime: 2592000,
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
  [Building.IDS.SHIPYARD]: {
    slots: 2,
    restorationCount: 1,
    restorationModule: 'SHIPYARD_EFFICIENCY',
    rates: [[1, 2], [1, 1], [5, 4]],
    processorTypes: [4, 5],
    constructionTime: 4665600,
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
  [Building.IDS.SPACEPORT]: {
    slots: 5,
    restorationCount: 4,
    restorationModule: 'SPACEPORT_CAPACITY',
    rates: [[1, 1]],
    processorTypes: [],
    constructionTime: 1866240,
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
  [Building.IDS.MARKETPLACE]: {
    slots: 4,
    restorationCount: 3,
    restorationModule: 'MARKETPLACE_CAPACITY',
    rates: [[1, 1]],
    processorTypes: [],
    constructionTime: 2592000,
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
  [Building.IDS.HABITAT]: {
    slots: 4,
    restorationCount: 3,
    restorationModule: 'HABITAT_CAPACITY',
    rates: [[1, 1]],
    processorTypes: [],
    constructionTime: 3628800,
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
  [Building.IDS.TANK_FARM]: {
    slots: 2,
    restorationCount: 1,
    restorationModule: 'TANK_FARM_CAPACITY',
    rates: [[1, 1]],
    processorTypes: [],
    constructionTime: 1555200,
    inputs: {
      [Product.IDS.CEMENT]: 100000,
      [Product.IDS.STEEL_BEAM]: 25000,
      [Product.IDS.STEEL_SHEET]: 25000,
      [Product.IDS.STAINLESS_STEEL_SHEET]: 100000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 1
    }
  }
};

export const modules = {
  WAREHOUSE_CAPACITY: {
    buildingTypes: [Building.IDS.WAREHOUSE, Building.IDS.TANK_FARM],
    hostType: Building.IDS.WAREHOUSE,
    kind: 'CAPACITY',
    max: 2,
    installationTime: 864000,
    inputs: {
      [Product.IDS.CEMENT]: 200000,
      [Product.IDS.STEEL_BEAM]: 175000,
      [Product.IDS.STEEL_SHEET]: 100000
    }
  },
  EXTRACTOR_EFFICIENCY: {
    buildingTypes: [Building.IDS.EXTRACTOR],
    hostType: Building.IDS.EXTRACTOR,
    kind: 'EFFICIENCY',
    max: 2,
    installationTime: 725760,
    inputs: {
      [Product.IDS.CEMENT]: 87500,
      [Product.IDS.STEEL_BEAM]: 105000,
      [Product.IDS.POLYACRYLONITRILE_FABRIC]: 1050,
      [Product.IDS.POWER_MODULE]: 2
    }
  },
  EXTRACTOR_LINE: {
    buildingTypes: [Building.IDS.EXTRACTOR],
    hostType: Building.IDS.EXTRACTOR,
    kind: 'LINE',
    max: 2,
    installationTime: 1244160,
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
    buildingTypes: [Building.IDS.REFINERY],
    hostType: Building.IDS.REFINERY,
    kind: 'EFFICIENCY',
    max: 2,
    installationTime: 1658880,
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
    buildingTypes: [Building.IDS.REFINERY],
    hostType: Building.IDS.REFINERY,
    kind: 'LINE',
    max: 2,
    installationTime: 2488320,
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
    buildingTypes: [Building.IDS.REFINERY],
    hostType: Building.IDS.REFINERY,
    kind: 'CHANGEOVER',
    max: 1,
    installationTime: 622080,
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
    buildingTypes: [Building.IDS.BIOREACTOR],
    hostType: Building.IDS.BIOREACTOR,
    kind: 'EFFICIENCY',
    max: 2,
    installationTime: 1382400,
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
    buildingTypes: [Building.IDS.BIOREACTOR],
    hostType: Building.IDS.BIOREACTOR,
    kind: 'LINE',
    max: 2,
    installationTime: 2073600,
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
    buildingTypes: [Building.IDS.BIOREACTOR],
    hostType: Building.IDS.BIOREACTOR,
    kind: 'CHANGEOVER',
    max: 1,
    installationTime: 518400,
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
    buildingTypes: [Building.IDS.FACTORY],
    hostType: Building.IDS.FACTORY,
    kind: 'EFFICIENCY',
    max: 2,
    installationTime: 2592000,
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
    buildingTypes: [Building.IDS.FACTORY],
    hostType: Building.IDS.FACTORY,
    kind: 'LINE',
    max: 2,
    installationTime: 3110400,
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
    buildingTypes: [Building.IDS.FACTORY],
    hostType: Building.IDS.FACTORY,
    kind: 'CHANGEOVER',
    max: 1,
    installationTime: 777600,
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
    buildingTypes: [Building.IDS.SHIPYARD],
    hostType: Building.IDS.SHIPYARD,
    kind: 'EFFICIENCY',
    max: 2,
    installationTime: 4665600,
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
    buildingTypes: [Building.IDS.SHIPYARD],
    hostType: Building.IDS.SHIPYARD,
    kind: 'ASSEMBLY_LINE',
    max: 2,
    installationTime: 5598720,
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
    buildingTypes: [Building.IDS.SHIPYARD],
    hostType: Building.IDS.SHIPYARD,
    kind: 'DRY_DOCK',
    max: 2,
    installationTime: 5598720,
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
    buildingTypes: [Building.IDS.SHIPYARD],
    hostType: Building.IDS.SHIPYARD,
    kind: 'CHANGEOVER',
    max: 1,
    installationTime: 2332800,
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
    buildingTypes: [Building.IDS.SPACEPORT],
    hostType: Building.IDS.SPACEPORT,
    kind: 'CAPACITY',
    max: 5,
    installationTime: 1866240,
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
    buildingTypes: [Building.IDS.SPACEPORT],
    hostType: Building.IDS.SPACEPORT,
    kind: 'TRAFFIC_CONTROL',
    max: 1,
    installationTime: 933120,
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
    buildingTypes: [Building.IDS.MARKETPLACE],
    hostType: Building.IDS.MARKETPLACE,
    kind: 'CAPACITY',
    max: 4,
    installationTime: 2592000,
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
    buildingTypes: [Building.IDS.HABITAT],
    hostType: Building.IDS.HABITAT,
    kind: 'CAPACITY',
    max: 4,
    installationTime: 3628800,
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
    buildingTypes: [Building.IDS.HABITAT],
    hostType: Building.IDS.HABITAT,
    kind: 'COMMUNAL_FACILITIES',
    max: 1,
    installationTime: 1451520,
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
    buildingTypes: [Building.IDS.WAREHOUSE, Building.IDS.TANK_FARM],
    hostType: Building.IDS.TANK_FARM,
    kind: 'CAPACITY',
    max: 2,
    installationTime: 1555200,
    inputs: {
      [Product.IDS.CEMENT]: 100000,
      [Product.IDS.STEEL_BEAM]: 25000,
      [Product.IDS.STEEL_SHEET]: 25000,
      [Product.IDS.STAINLESS_STEEL_SHEET]: 100000,
      [Product.IDS.FLUIDS_AUTOMATION_MODULE]: 1
    }
  }
};
