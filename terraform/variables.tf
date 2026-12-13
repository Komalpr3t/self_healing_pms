variable "aws_region" {
  description = "AWS region for cluster and database provisioning"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Base name for infrastructure resources"
  type        = string
  default     = "self-healing-pms"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "production"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "kubernetes_version" {
  description = "EKS control plane Kubernetes version"
  type        = string
  default     = "1.31"
}

variable "node_instance_types" {
  description = "EC2 instance types for the EKS managed node group"
  type        = list(string)
  default     = ["t3.medium"]
}

variable "db_username" {
  description = "PostgreSQL administrator username"
  type        = string
  default     = "postgres"
}

variable "db_password" {
  description = "PostgreSQL administrator password"
  type        = string
  sensitive   = true
}

variable "jwt_secret" {
  description = "JWT signing secret shared across microservices"
  type        = string
  sensitive   = true
}
