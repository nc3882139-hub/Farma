export interface AIProvider { chat(messages:{role:'user'|'assistant';content:string}[],context:string):Promise<string> }
export interface ImageAnalysisProvider { analyze(file:File,crop:string,symptoms:string[]):Promise<{possibleIssues:string[];observed:string[];confidence:'Low'|'Medium'|'High';guidance:string[]}> }
export interface WeatherProvider { current(location:string):Promise<unknown>; forecast(location:string):Promise<unknown> }
export interface MandiProvider { search(filters:Record<string,string>):Promise<unknown[]> }
