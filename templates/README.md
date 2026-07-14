# Templates

This folder contains **opt-in templates** that provide pre-built infrastructure for common features. Templates are not automatically included in your project - you choose which ones to adopt based on your needs.

## Available Templates

| Template | Description | When to Use |
|----------|-------------|-------------|
| [auth](./auth/) | User authentication with Supabase | When your app needs login, signup, or user-specific data |
| [project.json.example](./project.json.example) | Project metadata schema | Auto-created by `npm run start-feature`, reference for manual creation |

## How Templates Work

1. **Browse**: Look through the template folders to understand what's included
2. **Copy**: Copy the files you need to their target locations
3. **Customize**: Modify the copied files to match your requirements
4. **Integrate**: The `/build` command will guide you on when to use templates

## Template Structure

Each template contains:

```
templates/[name]/
├── README.md              # Documentation and adoption guide
├── migrations/            # Database migrations (if needed)
├── actions/               # Server Actions
├── lib/                   # Utility functions
├── components/            # UI components
└── pages/                 # Example page implementations
```

## Philosophy

Templates are designed to be:

- **Minimal**: Only the bare essentials, easy to understand
- **Customizable**: Copy and modify freely
- **Well-documented**: Clear instructions in each README
- **Production-ready**: Following all coding guidelines

## Adding New Templates

When creating a new template:

1. Create folder: `templates/[name]/`
2. Add `README.md` with adoption instructions
3. Include all necessary files with inline documentation
4. Update this index file
5. Reference in `/build` commands if applicable

