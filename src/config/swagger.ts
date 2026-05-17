import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Discussion Platform API',
      version: '1.0.0',
      description: 'API documentation for the Discussion Platform Backend',
    },
    servers: [
      {
        url: 'https://reddit-clone-backend-z5nv.onrender.com',
        description: 'Production server (Render)',
      },
      {
        url: 'http://localhost:5000',
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Authorization header using the Bearer scheme. Example: "Authorization: Bearer {token}"'
        }
      },
      schemas: {
        Community: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            communityName: { type: 'string' },
            communityType: { type: 'string' },
            communityImageURL: { type: 'string' },
            isPrivate: { type: 'boolean' },
            members: { type: 'array', items: { type: 'string' } },
            admins: { type: 'array', items: { type: 'string' } },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Post: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            communityId: { type: 'string' },
            postData: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                body: { type: 'string' }
              }
            },
            userId: { type: 'string' },
            username: { type: 'string' },
            selectedFile: { type: 'string' },
            votes: { type: 'number' },
            comments: { type: 'array', items: { type: 'string' } },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Comment: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            creatorId: { type: 'string' },
            creatorDisplayText: { type: 'string' },
            communityId: { type: 'string' },
            postId: { type: 'string' },
            postTitle: { type: 'string' },
            text: { type: 'string' },
            parentId: { type: 'string' },
            depth: { type: 'number' },
            votes: { type: 'number' },
            replies: { type: 'array', items: { type: 'string' } },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            uid: { type: 'string' },
            email: { type: 'string' },
            displayName: { type: 'string' },
            photoURL: { type: 'string' },
            communitySnippets: { type: 'array', items: { type: 'object' } },
            postVotes: { type: 'array', items: { type: 'object' } },
            savedPosts: { type: 'array', items: { type: 'object' } },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            error: { type: 'string' }
          }
        },
        Success: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            data: { type: 'object' }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API docs
};

const swaggerSpec = swaggerJsdoc(options);

export const setupSwagger = (app: Express) => {
  const swaggerUiOptions = {
    explorer: true,
    swaggerOptions: {
      persistAuthorization: true,
    },
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Discussion Platform API Documentation'
  };

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));
  console.log('Swagger docs available at http://localhost:5000/api-docs');
};
