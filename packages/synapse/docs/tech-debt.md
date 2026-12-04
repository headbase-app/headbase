# Tech Debt
A log of tech debt.

## Database migrations require custom NestJS config
In order for the migration SQL files to be included in the build, custom compiler options are required in
`nest-cli.json`. Could there be a way to change this, such as using drizzle for migrations too?
