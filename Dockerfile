# --- Build Stage ---
    FROM node:20-alpine AS builder
    WORKDIR /app
    
    # Install dependencies
    COPY package*.json ./
    RUN npm install
    
    # Copy rest of the app
    COPY . .
    
    # Build Next.js
    RUN npm run build
    
    # --- Production Stage ---
    FROM node:20-alpine
    WORKDIR /app
    
    ENV NODE_ENV=production
    
    # Copy built output
    COPY --from=builder /app ./
    
    # Install only production deps
    RUN npm install --omit=dev
    
    # Expose port Next.js runs on
    EXPOSE 3000
    
    # Run Next.js
    CMD ["npm", "start"]
    