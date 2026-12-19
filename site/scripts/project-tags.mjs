export function projectTagDefinitions(){
 return [
  {id:'human-ai-interaction',title:'Human–AI Interaction'},
  {id:'ai-agents',title:'AI Agents'},
  {id:'ai-ai-interaction',title:'AI–AI Interaction'},
  {id:'ai-agent-societies-collective-behavior',title:'AI Agent Societies & Collective Behavior'},
  {id:'ai-society-emergent-phenomenon',title:'AI, Society, & Emergent Phenomenon'},
  {id:'computational-social-science',title:'Computational Social Science'},
  {id:'deep-learning',title:'Deep Learning'},
  {id:'unstructured-big-data',title:'Unstructured Big Data'}
 ];
}
export function projectTagIds(project){
 if(Array.isArray(project.projectTagIds))return project.projectTagIds;
 const mapping={'human-ai-interaction':'human-ai-interaction','ai-agency-autonomy':'ai-agents','ai-ai-interaction':'ai-ai-interaction','ai-agent-societies-collective-behavior':'ai-agent-societies-collective-behavior','ai-society-coevolution':'ai-society-emergent-phenomenon','computational-communication':'computational-social-science','computational-social-science':'computational-social-science'};
 return [...new Set((project.researchAreaIds||[]).map(id=>mapping[id]).filter(Boolean))];
}
