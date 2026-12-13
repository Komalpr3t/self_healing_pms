{{- define "self-healing-pms.labels" -}}
app.kubernetes.io/part-of: self-healing-pms
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version }}
{{- end -}}
