# CMN Workflow Application

A React-based Certificate of Medical Necessity (CMN) workflow application for healthcare providers.

## Features

- **Face Sheet Upload & Analysis**: AI-powered document processing
- **CMN Form Generation**: Guided form completion with validation
- **Equipment Selection**: Sales team workflow for medical equipment
- **AI Summary Generation**: Automated medical necessity statements
- **MCD CMN Generation**: Medicare-compliant form generation
- **PDF Export**: Professional document output

## Technology Stack

- React 18 + TypeScript
- Vite (Build tool)
- Tailwind CSS (Styling)
- Lucide React (Icons)

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deployment

### Netlify Deployment

This project is configured for easy deployment on Netlify:

1. **Connect Repository**: Link your Git repository to Netlify
2. **Build Settings**: 
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node.js version: `20`
3. **Deploy**: Netlify will automatically build and deploy

### Manual Deployment

1. Run `npm run build`
2. Upload the `dist` folder contents to your web server
3. Configure SPA redirects (all routes → `/index.html`)

## Workflow Steps

1. **Face Sheet Upload** - Document upload and OCR processing
2. **Data Analysis** - AI extraction of relevant medical information
3. **CMN Form** - Guided completion of Certificate of Medical Necessity
4. **Equipment Selection** - Sales team adds required medical equipment
5. **Summary Generation** - AI creates medical necessity summary
6. **MCD CMN Generation** - Medicare-compliant form creation
7. **Complete** - Final review and PDF export

## Configuration

The application includes:
- SPA routing configuration (`netlify.toml`)
- Security headers
- Performance optimizations
- Mobile-responsive design

## Support

For technical support or feature requests, contact the development team.
