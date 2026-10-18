import xml.etree.ElementTree as ET
from sys import argv

class Converter():
    def __init__(self, path : str):
        self.filePath = path
        self.NAMESPACE = "http://www.uniovi.es"
        self.root = ET.Element('svg', xmlns="http://www.w3.org/2000/svg")
        
    def getNameSpaceName(self, name : str) -> str:
        return "{" + self.NAMESPACE + "}" + name
        
    def createPath(self):
        tree = ET.parse(self.filePath)
        
        allPoints = tree.findall(f".//{self.getNameSpaceName('route')}//{self.getNameSpaceName('point')}")
        
        maxy = 0
        
        coords = ""
        points = []
        texts = []
        lines = []
        
        for i, point in enumerate(allPoints):
            altitude = -1*float(point.get("altitude"))/50
            xval = i*5
            coords += '{},{} '.format(xval, altitude)
            maxy = altitude if altitude < maxy else maxy
            points.append(ET.Element("circle", {
                "cx": str(xval),
                "cy": str(altitude),
                "r": "0.5",
                "fill": "#a12020"
            }))
            if point.text == None:
                continue
            lines.append(ET.Element("line", {
                "x1": str(xval),
                "x2": str(xval),
                "y1": str(altitude),
                "y2": "0",
                "fill": "none",
                "stroke-width": "0.4",
                "stroke": "#000000",
                "stroke-dasharray": "0.7 0.7"
            }))
            text = ET.Element("text", {
                "x": str(xval),
                "y": "1",
                "style": "writing-mode: tb; glyph-orientation-vertical: 0;",
                "font-size": "3"
            })
            text.text = point.text
            texts.append(text)
        
        self.root.set("viewBox", f"{-5} {maxy - 4} {len(allPoints)*5 + 10} {abs(maxy) + 14}")
        
        ET.SubElement(self.root, 'polyline', {
            "fill": "none",
            "stroke-width": "0.4",
            "stroke": "#eb2525",
            "points" : coords
        })
        
        for l in lines:
            self.root.append(l)
        
        for p in points:
            self.root.append(p)
        
        for t in texts:
            self.root.append(t)
        
    def save(self, name : str):
        tree = ET.ElementTree(self.root)
        ET.indent(tree)
        tree.write(name, encoding='utf-8', xml_declaration=True)
    
    def convertFile(self):
        self.createPath()
        self.save("result.svg")

if __name__ == "__main__":
    if len(argv) != 2:
        print("Wrong use!\nCorrect use is: py xml2altimetria.py [origin path]")
        exit()
    
    converter = Converter(argv[1])
    converter.convertFile()