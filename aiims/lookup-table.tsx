export const aiimsFunctions: Record<string, string> = {
    control: "Control",
    operations: "Operations",
    planning: "Planning",
    logistics: "Logistics",
    public_info: "Public Information",
};

export const roleNames: Record<string, string> = {
    incident_controller: "Incident Controller",
    safety_officer: "Safety Officer",
    liaison_officer: "Liaison Officer",
    deputy_incident_controller: "Deputy Incident Controller",
    public_information_officer: "Public Information Officer",
    field_team_leader: "Field Team Leader",
    operations_officer: "Operations Officer",
    sector_or_division_commander: "Sector/Division Commander",
    staging_area_manager: "Staging Area Manager",
    air_operations_manager: "Air Operations Manager",
    situation_officer: "Situation Officer",
    planning_officer: "Planning Officer",
    gis_or_mapping_officer: "GIS/Mapping Officer",
    intelligence_or_analysis_officer: "Intelligence/Analysis Officer",
    technical_specialist: "Technical Specialist",
    incident_action_plan_officer: "Incident Action Plan Officer",
    communications_officer: "Communications Officer",
    logistics_officer: "Logistics Officer",
    supply_or_procurement_officer: "Supply/Procurement Officer",
    transport_officer: "Transport Officer",
    facilities_officer: "Facilities Officer",
    ground_support_officer: "Ground Support Officer",
    media_liaison_team: "Media Liaison Team",
    evacuation_coordinator: "Evacuation Coordinator",
    traffic_or_crowd_management_lead: "Traffic/Crowd Management Lead",
    resources_officer: "Resources Officer",
    impact_assessment_officer: "Impact Assessment Officer",
    resource_tracking_officer: "Resource Tracking Officer",
    warnings_or_alerts_officer: "Warnings/Alerts Officer",
    community_engagement_team: "Community Engagement Team",
    intelligence_or_risk_officer: "Intelligence/Risk Officer",
    analysis_officer: "Analysis Officer",
    media_coordinator: "Media Coordinator",
    medical_response_lead: "Medical Response Lead",
    responder_welfare_medical_support: "Responder Welfare & Medical Support",
    planning_and_intelligence_lead: "Planning & Intelligence Lead",
    logistics_and_supply_lead: "Logistics & Supply Lead",
    afp_liaison: "AFP Liaison",
    adf_liaison: "ADF Liaison",
    amsa_liaison: "AMSA Liaison",
    ema_federal_coordination: "EMA Federal Coordination",
    adf_logistics_support: "ADF Logistics Support",
    national_sar_support: "National SAR Support",
    bom_hazard_forecasting: "Bureau of Meteorology Hazard Forecasting",
    geoscience_modelling: "Geoscience Australia Modelling",
    adf_transport_support: "ADF Transport Support",
    adf_engineering_support: "ADF Engineering Support",
    federal_public_information_support: "Federal Public Information Support",

    // New Field Roles
    field_team_member: "Field Team Member",
    rescue_technician: "Rescue Technician",
    hazmat_technician: "HAZMAT Technician",
    first_aid_responder: "First Aid Responder",
    chainsaw_operator: "Chainsaw Operator",
    flood_boat_operator: "Flood Boat Operator",
    usar_team_leader: "USAR Team Leader",
    usar_technician: "USAR Technician",
    damage_assessment_officer: "Damage Assessment Officer",
    remote_area_team_member: "Remote Area Team Member",
    firefighter: "Firefighter",
    paramedic: "Paramedic",
    police_officer: "Police Officer",
};

export const lookupTable: Record<string, any> = {
  fire_and_rescue: {
    control: {
      level_1: [{ role: 'incident_controller', vector: 'Remote' }],
      level_2: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'safety_officer', vector: 'Proximate' },
        { role: 'liaison_officer', vector: 'Proximate' },
      ],
      level_3: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'deputy_incident_controller', vector: 'Remote' },
        { role: 'safety_officer', vector: 'Proximate' },
        { role: 'liaison_officer', vector: 'Proximate' },
        { role: 'public_information_officer', vector: 'Proximate' },
      ],
    },
    operations: {
      level_1: [
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'firefighter', vector: 'Direct' },
      ],
      level_2: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'sector_or_division_commander', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'firefighter', vector: 'Direct' },
        { role: 'rescue_technician', vector: 'Direct' },
      ],
      level_3: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'sector_or_division_commander', vector: 'Proximate' },
        { role: 'staging_area_manager', vector: 'Proximate' },
        { role: 'air_operations_manager', vector: 'Proximate' },
        { role: 'usar_team_leader', vector: 'Direct' },
        { role: 'hazmat_technician', vector: 'Direct' },
        { role: 'firefighter', vector: 'Direct' },
      ],
    },
    planning: {
      level_1: [{ role: 'situation_officer', vector: 'Remote' }],
      level_2: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'gis_or_mapping_officer', vector: 'Remote' },
      ],
      level_3: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'intelligence_or_analysis_officer', vector: 'Remote' },
        { role: 'technical_specialist', vector: 'Proximate' },
        { role: 'incident_action_plan_officer', vector: 'Remote' },
      ],
    },
    logistics: {
      level_1: [{ role: 'communications_officer', vector: 'Proximate' }],
      level_2: [
        { role: 'logistics_officer', vector: 'Proximate' },
        { role: 'supply_or_procurement_officer', vector: 'Proximate' },
      ],
      level_3: [
        { role: 'logistics_officer', vector: 'Proximate' },
        { role: 'transport_officer', vector: 'Proximate' },
        { role: 'facilities_officer', vector: 'Proximate' },
        { role: 'ground_support_officer', vector: 'Proximate' },
      ],
    },
    public_info: {
      level_1: [],
      level_2: [{ role: 'public_information_officer', vector: 'Proximate' }],
      level_3: [
        { role: 'public_information_officer', vector: 'Proximate' },
        { role: 'media_liaison_team', vector: 'Proximate' },
      ],
    },
  },
  state_emergency_service: {
    control: {
      level_1: [{ role: 'incident_controller', vector: 'Remote' }],
      level_2: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'liaison_officer', vector: 'Proximate' },
      ],
      level_3: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'deputy_incident_controller', vector: 'Remote' },
        { role: 'public_information_officer', vector: 'Proximate' },
      ],
    },
    operations: {
      level_1: [
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'field_team_member', vector: 'Direct' },
      ],
      level_2: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'sector_or_division_commander', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'chainsaw_operator', vector: 'Direct' },
      ],
      level_3: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'evacuation_coordinator', vector: 'Proximate' },
        { role: 'traffic_or_crowd_management_lead', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'flood_boat_operator', vector: 'Direct' },
      ],
    },
    planning: {
      level_1: [{ role: 'situation_officer', vector: 'Remote' }],
      level_2: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'resources_officer', vector: 'Remote' },
      ],
      level_3: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'gis_or_mapping_officer', vector: 'Remote' },
        { role: 'impact_assessment_officer', vector: 'Proximate' },
      ],
    },
    logistics: {
      level_1: [{ role: 'communications_officer', vector: 'Proximate' }],
      level_2: [
        { role: 'logistics_officer', vector: 'Proximate' },
        { role: 'supply_or_procurement_officer', vector: 'Proximate' },
      ],
      level_3: [
        { role: 'logistics_officer', vector: 'Proximate' },
        { role: 'transport_officer', vector: 'Proximate' },
        { role: 'resource_tracking_officer', vector: 'Remote' },
      ],
    },
    public_info: {
      level_1: [],
      level_2: [{ role: 'warnings_or_alerts_officer', vector: 'Remote' }],
      level_3: [
        { role: 'public_information_officer', vector: 'Proximate' },
        { role: 'community_engagement_team', vector: 'Proximate' },
      ],
    },
  },
  police_services: {
    control: {
      level_1: [{ role: 'incident_controller', vector: 'Remote' }],
      level_2: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'safety_officer', vector: 'Proximate' },
        { role: 'liaison_officer', vector: 'Proximate' },
      ],
      level_3: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'deputy_incident_controller', vector: 'Remote' },
        { role: 'intelligence_or_risk_officer', vector: 'Remote' },
      ],
    },
    operations: {
      level_1: [
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'police_officer', vector: 'Direct' },
      ],
      level_2: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'sector_or_division_commander', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'police_officer', vector: 'Direct' },
      ],
      level_3: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'traffic_or_crowd_management_lead', vector: 'Direct' },
        { role: 'evacuation_coordinator', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'police_officer', vector: 'Direct' },
      ],
    },
    planning: {
      level_1: [{ role: 'situation_officer', vector: 'Remote' }],
      level_2: [{ role: 'planning_officer', vector: 'Remote' }],
      level_3: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'analysis_officer', vector: 'Remote' },
        { role: 'technical_specialist', vector: 'Proximate' },
      ],
    },
    logistics: {
      level_1: [{ role: 'communications_officer', vector: 'Proximate' }],
      level_2: [{ role: 'logistics_officer', vector: 'Proximate' }],
      level_3: [
        { role: 'logistics_officer', vector: 'Proximate' },
        { role: 'transport_officer', vector: 'Proximate' },
        { role: 'facilities_officer', vector: 'Proximate' },
      ],
    },
    public_info: {
      level_1: [],
      level_2: [{ role: 'public_information_officer', vector: 'Proximate' }],
      level_3: [
        { role: 'public_information_officer', vector: 'Proximate' },
        { role: 'media_coordinator', vector: 'Proximate' },
      ],
    },
  },
  ambulance_and_medical: {
    control: {
      level_1: [{ role: 'incident_controller', vector: 'Remote' }],
      level_2: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'liaison_officer', vector: 'Proximate' },
      ],
      level_3: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'public_information_officer', vector: 'Proximate' },
      ],
    },
    operations: {
      level_1: [
        { role: 'medical_response_lead', vector: 'Direct' },
        { role: 'paramedic', vector: 'Direct' },
      ],
      level_2: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'paramedic', vector: 'Direct' },
        { role: 'first_aid_responder', vector: 'Direct' },
      ],
      level_3: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'medical_response_lead', vector: 'Direct' },
        { role: 'evacuation_coordinator', vector: 'Proximate' },
        { role: 'paramedic', vector: 'Direct' },
      ],
    },
    planning: {
      level_1: [{ role: 'situation_officer', vector: 'Remote' }],
      level_2: [{ role: 'planning_officer', vector: 'Remote' }],
      level_3: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'technical_specialist', vector: 'Proximate' },
      ],
    },
    logistics: {
      level_1: [{ role: 'communications_officer', vector: 'Proximate' }],
      level_2: [{ role: 'logistics_officer', vector: 'Proximate' }],
      level_3: [
        { role: 'logistics_officer', vector: 'Proximate' },
        { role: 'responder_welfare_medical_support', vector: 'Proximate' },
      ],
    },
    public_info: {
      level_1: [],
      level_2: [{ role: 'warnings_or_alerts_officer', vector: 'Remote' }],
      level_3: [{ role: 'public_information_officer', vector: 'Proximate' }],
    },
  },
  maritime_and_water_rescue: {
    control: {
      level_1: [{ role: 'incident_controller', vector: 'Remote' }],
      level_2: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'liaison_officer', vector: 'Proximate' },
      ],
      level_3: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'deputy_incident_controller', vector: 'Remote' },
      ],
    },
    operations: {
      level_1: [
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'flood_boat_operator', vector: 'Direct' },
      ],
      level_2: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'flood_boat_operator', vector: 'Direct' },
      ],
      level_3: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'air_operations_manager', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'flood_boat_operator', vector: 'Direct' },
      ],
    },
    planning: {
      level_1: [{ role: 'situation_officer', vector: 'Remote' }],
      level_2: [{ role: 'planning_officer', vector: 'Remote' }],
      level_3: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'gis_or_mapping_officer', vector: 'Remote' },
      ],
    },
    logistics: {
      level_1: [{ role: 'communications_officer', vector: 'Proximate' }],
      level_2: [{ role: 'logistics_officer', vector: 'Proximate' }],
      level_3: [
        { role: 'logistics_officer', vector: 'Proximate' },
        { role: 'transport_officer', vector: 'Proximate' },
      ],
    },
    public_info: {
      level_1: [],
      level_2: [{ role: 'public_information_officer', vector: 'Proximate' }],
      level_3: [{ role: 'public_information_officer', vector: 'Proximate' }],
    },
  },
  land_and_environmental_management: {
    control: {
      level_1: [{ role: 'incident_controller', vector: 'Remote' }],
      level_2: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'liaison_officer', vector: 'Proximate' },
      ],
      level_3: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'deputy_incident_controller', vector: 'Remote' },
        { role: 'public_information_officer', vector: 'Proximate' },
      ],
    },
    operations: {
      level_1: [
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'remote_area_team_member', vector: 'Direct' },
      ],
      level_2: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'sector_or_division_commander', vector: 'Proximate' },
        { role: 'field_team_leader', vector: 'Direct' },
        { role: 'remote_area_team_member', vector: 'Direct' },
      ],
      level_3: [
        { role: 'operations_officer', vector: 'Proximate' },
        { role: 'air_operations_manager', vector: 'Proximate' },
        { role: 'technical_specialist', vector: 'Direct' },
        { role: 'field_team_leader', vector: 'Direct' },
      ],
    },
    planning: {
      level_1: [{ role: 'situation_officer', vector: 'Remote' }],
      level_2: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'gis_or_mapping_officer', vector: 'Remote' },
      ],
      level_3: [
        { role: 'planning_officer', vector: 'Remote' },
        { role: 'impact_assessment_officer', vector: 'Proximate' },
        { role: 'technical_specialist', vector: 'Proximate' },
      ],
    },
    logistics: {
      level_1: [{ role: 'communications_officer', vector: 'Proximate' }],
      level_2: [{ role: 'logistics_officer', vector: 'Proximate' }],
      level_3: [
        { role: 'logistics_officer', vector: 'Proximate' },
        { role: 'ground_support_officer', vector: 'Proximate' },
        { role: 'facilities_officer', vector: 'Proximate' },
      ],
    },
    public_info: {
      level_1: [],
      level_2: [{ role: 'public_information_officer', vector: 'Proximate' }],
      level_3: [
        { role: 'public_information_officer', vector: 'Proximate' },
        { role: 'community_engagement_team', vector: 'Proximate' },
      ],
    },
  },
  emergency_management_governance: {
    control: {
      level_1: [{ role: 'incident_controller', vector: 'Remote' }],
      level_2: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'liaison_officer', vector: 'Remote' },
      ],
      level_3: [
        { role: 'incident_controller', vector: 'Remote' },
        { role: 'deputy_incident_controller', vector: 'Remote' },
        { role: 'public_information_officer', vector: 'Remote' },
      ],
    },
    operations: {
      level_1: [],
      level_2: [{ role: 'operations_officer', vector: 'Remote' }],
      level_3: [
        { role: 'operations_officer', vector: 'Remote' },
        { role: 'staging_area_manager', vector: 'Proximate' },
      ],
    },
    planning: {
      level_1: [{ role: 'situation_officer', vector: 'Remote' }],
      level_2: [{ role: 'planning_officer', vector: 'Remote' }],
      level_3: [
        { role: 'planning_and_intelligence_lead', vector: 'Remote' },
        { role: 'technical_specialist', vector: 'Remote' },
        { role: 'impact_assessment_officer', vector: 'Remote' },
      ],
    },
    logistics: {
      level_1: [{ role: 'communications_officer', vector: 'Remote' }],
      level_2: [{ role: 'logistics_officer', vector: 'Remote' }],
      level_3: [
        { role: 'logistics_and_supply_lead', vector: 'Remote' },
        { role: 'facilities_officer', vector: 'Proximate' },
      ],
    },
    public_info: {
      level_1: [],
      level_2: [{ role: 'public_information_officer', vector: 'Remote' }],
      level_3: [
        { role: 'public_information_officer', vector: 'Remote' },
        { role: 'media_liaison_team', vector: 'Remote' },
      ],
    },
  },
  federal_services: {
    control: {
      level_1: [],
      level_2: [{ role: 'liaison_officer', vector: 'Remote' }],
      level_3: [
        { role: 'afp_liaison', vector: 'Remote' },
        { role: 'adf_liaison', vector: 'Remote' },
        { role: 'amsa_liaison', vector: 'Remote' },
        { role: 'ema_federal_coordination', vector: 'Remote' },
      ],
    },
    operations: {
      level_1: [],
      level_2: [],
      level_3: [
        { role: 'adf_logistics_support', vector: 'Proximate' },
        { role: 'national_sar_support', vector: 'Remote' },
      ],
    },
    planning: {
      level_1: [],
      level_2: [],
      level_3: [
        { role: 'bom_hazard_forecasting', vector: 'Remote' },
        { role: 'geoscience_modelling', vector: 'Remote' },
      ],
    },
    logistics: {
      level_1: [],
      level_2: [],
      level_3: [
        { role: 'adf_transport_support', vector: 'Proximate' },
        { role: 'adf_engineering_support', vector: 'Proximate' },
      ],
    },
    public_info: {
      level_1: [],
      level_2: [],
      level_3: [{ role: 'federal_public_information_support', vector: 'Remote' }],
    },
  },
};
