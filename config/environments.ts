export interface EnvironmentConfig {
  value: string
  label: string
  host?: string
  userSuffix: string
}

export const ENVIRONMENT_OPTIONS: EnvironmentConfig[] = [
  {
    value: "dev",
    label: "Development",
    host: "localhost",
    userSuffix: "User",
  },
  {
    value: "test",
    label: "Test",
    host: "localhost",
    userSuffix: "User",
  },
  {
    value: "demo",
    label: "Demo",
    host: "localhost",
    userSuffix: "User",
  },
  {
    value: "poc",
    label: "POC",
    host: "localhost",
    userSuffix: "User",
  },
  {
    value: "stage",
    label: "Stage",
    host: "localhost",
    userSuffix: "User",
  },
  {
    value: "prod",
    label: "Production",
    host: "prod-host",
    userSuffix: "User",
  },
]

export const getEnvironmentConfig = (environment: string): EnvironmentConfig | undefined => {
  return ENVIRONMENT_OPTIONS.find((env) => env.value === environment)
}
