FROM node:24-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

#build time environment variables
ARG VITE_API_URL
ARG VITE_CLERK_PUBLISHABLE_KEY

#make them available to vite during run time
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_CLERK_PUBLISHABLE_KEY = ${VITE_CLERK_PUBLISHABLE_KEY}

RUN npm run build

EXPOSE 5173

CMD [ "npm", "run", "preview"]



