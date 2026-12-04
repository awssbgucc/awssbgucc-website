export type LabTone = 'purple' | 'blue' | 'magenta' | 'mint';

export type ArchitectureNode = {
  id: string;
  service: string;
  shortLabel: string;
  role: string;
  whyItIsHere: string;
  commonMistake: string;
  examTip: string;
  tone: LabTone;
};

export type ArchitectureBlueprint = {
  key: string;
  code: string;
  title: string;
  summary: string;
  nodes: ArchitectureNode[];
};

export type IncidentOption = {
  label: string;
  explanation: string;
};

export type IncidentScenario = {
  id: string;
  code: string;
  severity: 'SEV-1' | 'SEV-2';
  service: string;
  title: string;
  symptom: string;
  logLine: string;
  options: [IncidentOption, IncidentOption, IncidentOption, IncidentOption];
  correctIndex: 0 | 1 | 2 | 3;
};

export const ARCHITECTURE_BLUEPRINTS: ArchitectureBlueprint[] = [
  {
    key: 's3-cloudfront',
    code: '01',
    title: 'Static website on Amazon S3 and CloudFront',
    summary: 'Host your HTML, CSS and JavaScript files cheaply with HTTPS and private bucket access.',
    nodes: [
      {
        id: 'browser',
        service: 'Student Browser',
        shortLabel: 'HTTPS request',
        role: 'Sends a web request from a phone or laptop over HTTPS to your custom domain or CloudFront URL.',
        whyItIsHere: 'Users always connect to the closest CloudFront edge location rather than pulling raw files directly from S3.',
        commonMistake: 'Hardcoding http:// links inside HTML assets when the site loads over HTTPS, causing mixed-content browser blocks.',
        examTip: 'Remember that CloudFront terminates TLS/SSL close to users to reduce latency.',
        tone: 'blue',
      },
      {
        id: 'cloudfront',
        service: 'Amazon CloudFront',
        shortLabel: 'Global CDN',
        role: 'Caches static files at edge locations worldwide and routes dynamic misses back to your origin.',
        whyItIsHere: 'Serves pages quickly across Ghana and West Africa while keeping data transfer costs low.',
        commonMistake: 'Forgetting to run a cache invalidation after uploading a new index.html, then wondering why old text still renders.',
        examTip: 'CloudFront is an edge caching service; S3 stores the source objects.',
        tone: 'purple',
      },
      {
        id: 'acm',
        service: 'AWS Certificate Manager',
        shortLabel: 'TLS certificate',
        role: 'Issues and renews public HTTPS certificates for custom domains attached to CloudFront.',
        whyItIsHere: 'Gives visitors a verified padlock without manually renewing certificates every 90 days.',
        commonMistake: 'Creating the CloudFront ACM certificate in eu-west-1 instead of us-east-1 (N. Virginia), where CloudFront requires it.',
        examTip: 'For CloudFront distributions, public ACM certificates must live in us-east-1.',
        tone: 'magenta',
      },
      {
        id: 'oac',
        service: 'Origin Access Control',
        shortLabel: 'Signed origin request',
        role: 'Lets CloudFront sign requests to Amazon S3 using an IAM policy condition tied to your distribution.',
        whyItIsHere: 'Keeps the S3 bucket completely private with Block Public Access turned on.',
        commonMistake: 'Leaving Block Public Access off or setting a wildcard public read policy when CloudFront already proxies every asset.',
        examTip: 'Origin Access Control (OAC) replaced older Origin Access Identity (OAI) as the recommended S3 pattern.',
        tone: 'mint',
      },
      {
        id: 's3',
        service: 'Amazon S3 Bucket',
        shortLabel: 'Object origin',
        role: 'Stores compiled HTML, CSS, JavaScript and media objects with 11 nines of durability.',
        whyItIsHere: 'Costs pennies per gigabyte and scales automatically without provisioning web servers.',
        commonMistake: 'Enabling static website endpoint hosting on HTTP while wiring CloudFront to the REST bucket origin by mistake.',
        examTip: 'Private S3 bucket + CloudFront + OAC is a core Cloud Practitioner and Solutions Architect question.',
        tone: 'blue',
      },
    ],
  },
  {
    key: 'serverless-api',
    code: '02',
    title: 'Serverless campus API',
    summary: 'Handle form submissions, event check-ins and JSON APIs without maintaining an always-on server.',
    nodes: [
      {
        id: 'client',
        service: 'Web or Mobile App',
        shortLabel: 'REST client',
        role: 'Collects user input and sends JSON payloads over HTTPS using fetch().',
        whyItIsHere: 'Runs in the student browser and talks strictly to stateless API endpoints.',
        commonMistake: 'Embedding long-lived AWS IAM access keys inside client-side React code.',
        examTip: 'Never place IAM credentials in frontend code; use short-lived tokens or public API Gateway routes.',
        tone: 'blue',
      },
      {
        id: 'apigw',
        service: 'Amazon API Gateway',
        shortLabel: 'HTTP routing & throttling',
        role: 'Terminates HTTPS requests, checks routes, applies rate limits and triggers backend compute.',
        whyItIsHere: 'Protects your Lambda function from burst spam with stage throttling and request validation.',
        commonMistake: 'Missing CORS headers on error responses when frontend and API run on separate origins.',
        examTip: 'HTTP APIs cost less and run faster than REST APIs when you do not need advanced request transforms.',
        tone: 'purple',
      },
      {
        id: 'lambda',
        service: 'AWS Lambda',
        shortLabel: 'Stateless compute',
        role: 'Runs TypeScript or Python handler code on demand and bills per millisecond of execution.',
        whyItIsHere: 'Scales from zero requests overnight to dozens of concurrent event check-ins in seconds.',
        commonMistake: 'Opening a new database connection inside every invocation handler without reusing connections across warm containers.',
        examTip: 'Lambda execution roles grant permissions to AWS services; never bake static keys into environment variables.',
        tone: 'mint',
      },
      {
        id: 'dynamodb',
        service: 'Amazon DynamoDB',
        shortLabel: 'NoSQL persistence',
        role: 'Stores JSON items by partition and sort key with single-digit millisecond reads and writes.',
        whyItIsHere: 'Fits serverless workloads well because it connects over HTTPS rather than holding TCP connection pools.',
        commonMistake: 'Using Scan operations on large tables instead of Query on a well-chosen partition key.',
        examTip: 'Choose On-Demand capacity mode when traffic is spiky or unpredictable.',
        tone: 'magenta',
      },
      {
        id: 'cloudwatch',
        service: 'Amazon CloudWatch',
        shortLabel: 'Logs & alarms',
        role: 'Collects structured stdout logs, invocation metrics, error counts and duration percentiles.',
        whyItIsHere: 'Lets maintainers trace failures quickly during a live lab session.',
        commonMistake: 'Logging sensitive tokens or full personal records in plain console.log lines.',
        examTip: 'Lambda needs logs:CreateLogGroup, logs:CreateLogStream and logs:PutLogEvents in its execution role.',
        tone: 'blue',
      },
    ],
  },
  {
    key: 'genai-assistant',
    code: '03',
    title: 'Generative AI study assistant',
    summary: 'Answer student questions over campus study notes using managed foundation models on AWS.',
    nodes: [
      {
        id: 'portal-ui',
        service: 'Builder Portal Client',
        shortLabel: 'Prompt input',
        role: 'Captures a student study question and displays the structured answer and citations.',
        whyItIsHere: 'Keeps the prompt clean and enforces length bounds before calling the backend.',
        commonMistake: 'Sending unbounded chat history on every turn and hitting model context or cost limits.',
        examTip: 'Authenticate callers before letting them invoke foundation model endpoints.',
        tone: 'blue',
      },
      {
        id: 'api-entry',
        service: 'Amazon API Gateway',
        shortLabel: 'Gateway & auth',
        role: 'Validates session tokens and enforces per-user rate throttling on AI requests.',
        whyItIsHere: 'Stops runaway scripts from racking up inference charges.',
        commonMistake: 'Setting default 29-second API timeout without streaming long model responses.',
        examTip: 'Response streaming helps avoid gateway timeout errors on longer generations.',
        tone: 'purple',
      },
      {
        id: 'orchestrator',
        service: 'AWS Lambda Orchestrator',
        shortLabel: 'RAG coordinator',
        role: 'Fetches relevant study excerpts, builds a grounded prompt and calls the model API.',
        whyItIsHere: 'Keeps model instructions, guardrails and retrieval logic strictly on the server.',
        commonMistake: 'Calling the LLM directly without grounding it on verified notes, leading to confident guesses.',
        examTip: 'Retrieval-Augmented Generation (RAG) pairs an indexed knowledge source with a foundation model.',
        tone: 'mint',
      },
      {
        id: 'bedrock',
        service: 'Amazon Bedrock',
        shortLabel: 'Foundation models',
        role: 'Provides serverless access to multiple foundation models through a single IAM-controlled API.',
        whyItIsHere: 'No GPU clusters to rent or patch, and requests stay inside your AWS account boundary.',
        commonMistake: 'Requesting bedrock:InvokeModel without scoping the IAM resource ARN to the specific model IDs.',
        examTip: 'Amazon Bedrock is the managed service for invoking and customising foundation models on AWS.',
        tone: 'magenta',
      },
      {
        id: 'docs-store',
        service: 'Amazon S3 Knowledge Store',
        shortLabel: 'Verified source notes',
        role: 'Holds approved session slides, Markdown guides and lab notes used to ground answers.',
        whyItIsHere: 'Makes updating curriculum materials as simple as uploading revised Markdown files.',
        commonMistake: 'Uploading private or unreviewed files into the same prefix indexed for student retrieval.',
        examTip: 'Bedrock Knowledge Bases can sync directly from an S3 bucket prefix.',
        tone: 'blue',
      },
    ],
  },
];

export const INCIDENT_SCENARIOS: IncidentScenario[] = [
  {
    id: 'inc-s3-403',
    code: 'INC-01',
    severity: 'SEV-1',
    service: 'Amazon S3 + CloudFront',
    title: 'Portfolio website returns 403 AccessDenied after deploying',
    symptom:
      'A student uploaded their built portfolio folder to a private S3 bucket fronted by CloudFront Origin Access Control, but visiting the site URL returns 403 AccessDenied.',
    logLine: 'CloudFront GET /index.html -> Origin S3 returned HTTP 403 (AccessDenied, Code: AccessDenied)',
    options: [
      {
        label: 'Turn off Block Public Access and make every object in the S3 bucket public-read',
        explanation: 'Exposes the raw bucket endpoint to bypass CloudFront and weakens security posture.',
      },
      {
        label: 'Update the S3 bucket policy to allow s3:GetObject from cloudfront.amazonaws.com with aws:SourceArn matching the distribution, and set DefaultRootObject to index.html',
        explanation: 'OAC keeps the bucket private while explicitly granting CloudFront read permission scoped to that distribution.',
      },
      {
        label: 'Increase the AWS Lambda memory limit from 128 MB to 1024 MB',
        explanation: 'There is no Lambda function in a static S3 plus CloudFront architecture.',
      },
      {
        label: 'Change the S3 storage class from Standard to Glacier Deep Archive',
        explanation: 'Glacier classes require restore jobs before reads and would break live website serving.',
      },
    ],
    correctIndex: 1,
  },
  {
    id: 'inc-lambda-iam',
    code: 'INC-02',
    severity: 'SEV-1',
    service: 'AWS Lambda + DynamoDB',
    title: 'Check-in API fails with AccessDeniedException on PutItem',
    symptom:
      'Your campus check-in Lambda function runs when triggered by API Gateway, then crashes right before saving the check-in record to DynamoDB.',
    logLine: 'ERROR AccessDeniedException: User: arn:aws:sts::123456789012:assumed-role/checkin-fn-role is not authorized to perform: dynamodb:PutItem',
    options: [
      {
        label: 'Attach an inline IAM policy granting dynamodb:PutItem scoped to that specific table ARN onto checkin-fn-role',
        explanation: 'Lambda inherits permissions from its execution role; adding least-privilege PutItem on the table ARN fixes the error cleanly.',
      },
      {
        label: 'Paste your personal IAM user access key and secret key into the Lambda code file',
        explanation: 'Hardcoding personal credentials violates AWS security best practices and is unnecessary when execution roles exist.',
      },
      {
        label: 'Move the DynamoDB table into a public VPC subnet with an Internet Gateway',
        explanation: 'DynamoDB is accessed over its regional HTTPS endpoint; subnet placement does not fix an IAM permission error.',
      },
      {
        label: 'Enable Amazon S3 versioning on the deployment artifact bucket',
        explanation: 'S3 versioning has no effect on DynamoDB IAM permissions.',
      },
    ],
    correctIndex: 0,
  },
  {
    id: 'inc-ec2-sg',
    code: 'INC-03',
    severity: 'SEV-2',
    service: 'Amazon EC2 + VPC',
    title: 'Nginx web server on EC2 times out from student laptops',
    symptom:
      'You launched a t3.micro Amazon EC2 instance in a public subnet, installed Nginx, and curl http://localhost works inside SSH, but browsers hang with ERR_CONNECTION_TIMED_OUT.',
    logLine: 'ssh> curl -I http://localhost -> 200 OK | laptop> curl http://<public-ip> -> Connection timed out after 21000ms',
    options: [
      {
        label: 'Add an outbound rule in the Security Group for TCP port 80',
        explanation: 'Security Groups are stateful: outbound return traffic for an accepted inbound connection is already allowed, and inbound HTTP traffic still needs an inbound rule.',
      },
      {
        label: 'Add an inbound rule allowing TCP port 80 (HTTP) from 0.0.0.0/0 on the instance Security Group',
        explanation: 'Timeouts (rather than Connection Refused) typically mean packets are dropped by the Security Group before reaching Nginx.',
      },
      {
        label: 'Upgrade the instance type from t3.micro to t3.xlarge',
        explanation: 'Resizing CPU and memory will not open blocked firewall ports.',
      },
      {
        label: 'Stop and terminate the instance, then create an identical one in the same Security Group',
        explanation: 'Re-using the exact same Security Group rules will hit the same port block.',
      },
    ],
    correctIndex: 1,
  },
  {
    id: 'inc-billing-nat',
    code: 'INC-04',
    severity: 'SEV-2',
    service: 'AWS Billing + VPC',
    title: 'Unexpected hourly charges appear in an AWS Free Tier sandbox account',
    symptom:
      'A student followed a tutorial that created a test VPC, then deleted the EC2 instance a week later, yet daily charges are still climbing.',
    logLine: 'AWS Cost Explorer -> Service: EC2-Other ($0.045/hr NATGateway-Hours + Elastic IP Idle)',
    options: [
      {
        label: 'Delete only the Security Group attached to the stopped EC2 instance',
        explanation: 'Security Groups carry zero hourly cost and will not stop NAT Gateway billing.',
      },
      {
        label: 'Enable CloudFront caching in front of AWS Cost Explorer',
        explanation: 'Cost Explorer is an AWS Console tool and does not change running VPC resources.',
      },
      {
        label: 'Delete the unused NAT Gateway and release any unattached Elastic IP addresses in that region',
        explanation: 'NAT Gateways bill per hour and Elastic IPs bill while idle or unassociated, even with zero EC2 instances running.',
      },
      {
        label: 'Switch from the AWS Root user to an IAM Admin user',
        explanation: 'Changing which user views the console does not delete billable VPC resources.',
      },
    ],
    correctIndex: 2,
  },
  {
    id: 'inc-iam-keys',
    code: 'INC-05',
    severity: 'SEV-1',
    service: 'AWS IAM',
    title: 'Access keys pushed to a public GitHub repository',
    symptom:
      'During a Saturday lab, a student ran git push with a .env file containing an IAM access key ID and secret access key in a public repository.',
    logLine: 'AWS Health Dashboard -> Security Notification: Exposed IAM access key AKIA... detected on public GitHub',
    options: [
      {
        label: 'Delete the .env file in a new Git commit and leave the IAM key active',
        explanation: 'Past commits stay visible in Git history, and scanners scrape public keys within seconds.',
      },
      {
        label: 'Make the GitHub repository private without changing IAM',
        explanation: 'Anyone or any bot that already scraped the key still has full access until the key is deactivated.',
      },
      {
        label: 'Close your GitHub account completely',
        explanation: 'Does not revoke the active IAM key inside AWS.',
      },
      {
        label: 'Immediately deactivate and delete the exposed access key in IAM, check CloudTrail for unknown calls, and rotate credentials cleanly',
        explanation: 'Deactivating and deleting the key stops abuse at once, and CloudTrail shows whether unauthorized calls occurred.',
      },
    ],
    correctIndex: 3,
  },
];
