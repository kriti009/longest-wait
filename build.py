"""Inline the demo scripts into one file."""
import re
s=open('demo/index.html').read()
s=re.sub(r'<script src="([\w.]+)"></script>',lambda m:'<script>\n'+open('demo/'+m[1]).read()+'</script>',s)
open('longest-wait-demo.html','w').write(s)
