FROM public.ecr.aws/lambda/nodejs:18

# Copy function code

COPY . ${LAMBDA_TASK_ROOT}

# Install deps if needed (only if you use external packages)
# RUN npm install node-fetch

# Set the Lambda entry point
CMD [ "index.handler" ]
