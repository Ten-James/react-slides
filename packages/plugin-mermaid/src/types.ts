export interface MermaidAdapterProps {
  /** Mermaid chart definition string */
  chart: string
  /** Mapping from Mermaid node/edge ID to DiagramStepper region ID */
  regionMap: Record<string, string>
  /** Pass-through Mermaid configuration */
  config?: Record<string, unknown>
  /** CSS class name applied to the container div */
  className?: string
}
