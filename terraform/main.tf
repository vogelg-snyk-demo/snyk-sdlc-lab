resource "aws_s3_bucket" "lab" {
  bucket = "snyk-sdlc-lab-example"
}

resource "aws_s3_bucket_acl" "lab" {
  bucket = aws_s3_bucket.lab.id
  acl    = "public-read"
}

resource "aws_security_group" "lab" {
  name = "lab-sg"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
