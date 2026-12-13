output "eks_cluster_name" {
  description = "Provisioned EKS cluster name"
  value       = module.eks.cluster_name
}

output "eks_cluster_endpoint" {
  description = "Provisioned EKS API endpoint"
  value       = module.eks.cluster_endpoint
}

output "rds_endpoint" {
  description = "Provisioned PostgreSQL RDS endpoint"
  value       = aws_db_instance.postgres.endpoint
}
